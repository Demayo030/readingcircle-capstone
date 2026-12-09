import { manipulateAsync, SaveFormat, type Action } from 'expo-image-manipulator';
import { Component, createRef, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  Image,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type PanResponderInstance,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts } from '@/theme/tokens';

import { Icon } from './Icon';
import { notify } from './notify';
import { Txt } from './Txt';

/**
 * 사진 편집기 (Figma 게시판 플로우 2 '댓글작성7·8': 자르기 · 회전 · 그리기).
 * editPhoto(uri)를 부르면 전체 화면 편집기가 열리고, '완료'를 누르면 편집된 사진 주소를, 뒤로 가면 undefined를 돌려준다.
 * - 자르기·회전: expo-image-manipulator (웹·앱 모두)
 * - 그리기: 웹은 canvas, 앱은 화면 캡처(react-native-view-shot)로 사진에 합친다
 */

type Mode = 'view' | 'crop' | 'draw';
interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Stroke {
  color: string;
  pts: [number, number][];
}

const PEN_COLORS = ['#E5484D', '#35438B', '#E3C46A', '#23955A', '#000000', '#FFFFFF'];
const MIN_CROP = 48;
const HANDLE = 30;
const MAX_DIM = 1600;

let opener: ((uri: string, done: (uri: string | undefined) => void) => void) | null = null;

/** 편집기를 열고 결과를 기다린다. 편집기가 없으면(테스트 등) 원본 그대로 */
export function editPhoto(uri: string): Promise<string | undefined> {
  return new Promise((resolve) => {
    if (!opener) return resolve(uri);
    opener(uri, resolve);
  });
}

const toDataUri = (base64?: string, uri?: string) =>
  Platform.OS === 'web' && base64 ? `data:image/jpeg;base64,${base64}` : uri!;

interface State {
  uri: string | null;
  natural: { w: number; h: number } | null;
  area: { w: number; h: number } | null;
  mode: Mode;
  crop: Rect;
  strokes: Stroke[];
  color: string;
  busy: boolean;
}

const EMPTY: State = {
  uri: null,
  natural: null,
  area: null,
  mode: 'view',
  crop: { x: 0, y: 0, w: 0, h: 0 },
  strokes: [],
  color: PEN_COLORS[0],
  busy: false,
};

export class PhotoEditorHost extends Component<object, State> {
  state: State = EMPTY;
  private done: ((uri: string | undefined) => void) | null = null;
  private shot = createRef<ComponentRef<typeof View>>();
  /** 자르기 드래그: 어느 부분을 잡았는지와 시작 사각형 */
  private grab: { kind: 'move' | 'tl' | 'tr' | 'bl' | 'br'; start: Rect } | null = null;

  componentDidMount() {
    opener = (uri, done) => {
      this.done = done;
      this.setState({ ...EMPTY, area: this.state.area, uri });
      this.measure(uri);
    };
  }

  componentWillUnmount() {
    opener = null;
  }

  private measure(uri: string) {
    Image.getSize(
      uri,
      (w, h) => this.setState({ natural: { w, h } }),
      () => {
        notify('사진을 불러오지 못했어요.');
        this.close(undefined);
      },
    );
  }

  private close(result: string | undefined) {
    const done = this.done;
    this.done = null;
    this.setState({ ...EMPTY, area: this.state.area });
    done?.(result);
  }

  /** 화면에 보이는 사진 위치 (가운데 맞춤, 비율 유지) */
  private disp(): Rect | null {
    const { natural, area } = this.state;
    if (!natural || !area) return null;
    const k = Math.min(area.w / natural.w, area.h / natural.h);
    const w = natural.w * k;
    const h = natural.h * k;
    return { x: (area.w - w) / 2, y: (area.h - h) / 2, w, h };
  }

  private onArea = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    this.setState({ area: { w: width, h: height - 24 } });
  };

  /** 현재 사진에 동작을 적용해 새 사진으로 바꾼다 */
  private async apply(actions: Action[]) {
    const { uri } = this.state;
    if (!uri) return;
    this.setState({ busy: true });
    try {
      const r = await manipulateAsync(uri, actions, { compress: 0.92, format: SaveFormat.JPEG, base64: Platform.OS === 'web' });
      const next = toDataUri(r.base64, r.uri);
      this.setState({ uri: next, natural: { w: r.width, h: r.height }, mode: 'view', strokes: [], busy: false });
    } catch {
      notify('사진을 편집하지 못했어요.');
      this.setState({ busy: false });
    }
  }

  private rotate = () => this.apply([{ rotate: -90 }]);

  private startCrop = () => {
    const d = this.disp();
    if (!d) return;
    this.setState({ mode: 'crop', crop: { x: 0, y: 0, w: d.w, h: d.h } });
  };

  private confirmCrop = () => {
    const d = this.disp();
    const { natural, crop } = this.state;
    if (!d || !natural) return;
    const k = natural.w / d.w;
    const r = {
      originX: Math.max(0, Math.round(crop.x * k)),
      originY: Math.max(0, Math.round(crop.y * k)),
      width: Math.round(crop.w * k),
      height: Math.round(crop.h * k),
    };
    r.width = Math.min(r.width, natural.w - r.originX);
    r.height = Math.min(r.height, natural.h - r.originY);
    this.apply([{ crop: r }]);
  };

  /** 그린 선을 사진에 합친다 */
  private confirmDraw = async () => {
    const { strokes, uri, natural } = this.state;
    const d = this.disp();
    if (!strokes.length || !uri || !natural || !d) return this.setState({ mode: 'view', strokes: [] });
    this.setState({ busy: true });
    try {
      let next: string;
      let size = natural;
      if (Platform.OS === 'web') {
        next = await drawOnCanvas(uri, natural, strokes, natural.w / d.w);
      } else {
        next = await captureRef(this.shot, { format: 'jpg', quality: 0.92 });
        await new Promise<void>((res) =>
          Image.getSize(
            next,
            (w, h) => {
              size = { w, h };
              res();
            },
            () => res(),
          ),
        );
      }
      this.setState({ uri: next, natural: size, mode: 'view', strokes: [], busy: false });
    } catch {
      notify('그림을 합치지 못했어요.');
      this.setState({ busy: false });
    }
  };

  /** 완료: 너무 큰 사진은 줄여서 돌려준다 (기기 저장 공간 절약) */
  private finish = async () => {
    const { uri, natural } = this.state;
    if (!uri || !natural) return;
    const big = Math.max(natural.w, natural.h);
    if (big <= MAX_DIM) return this.close(uri);
    this.setState({ busy: true });
    try {
      const resize = natural.w >= natural.h ? { width: MAX_DIM } : { height: MAX_DIM };
      const r = await manipulateAsync(uri, [{ resize }], {
        compress: 0.85,
        format: SaveFormat.JPEG,
        base64: Platform.OS === 'web',
      });
      this.close(toDataUri(r.base64, r.uri));
    } catch {
      this.close(uri);
    }
  };

  private cropStart = (px: number, py: number) => {
    const c = this.state.crop;
    const near = (x: number, y: number) => Math.abs(px - x) < HANDLE && Math.abs(py - y) < HANDLE;
    const kind = near(c.x, c.y)
      ? 'tl'
      : near(c.x + c.w, c.y)
        ? 'tr'
        : near(c.x, c.y + c.h)
          ? 'bl'
          : near(c.x + c.w, c.y + c.h)
            ? 'br'
            : 'move';
    this.grab = { kind, start: { ...c } };
  };

  private cropMove = (dx: number, dy: number) => {
    const d = this.disp();
    if (!d || !this.grab) return;
    const s = this.grab.start;
    let { x, y, w, h } = s;
    if (this.grab.kind === 'move') {
      x = clamp(s.x + dx, 0, d.w - s.w);
      y = clamp(s.y + dy, 0, d.h - s.h);
    } else {
      const left = this.grab.kind === 'tl' || this.grab.kind === 'bl';
      const top = this.grab.kind === 'tl' || this.grab.kind === 'tr';
      if (left) {
        x = clamp(s.x + dx, 0, s.x + s.w - MIN_CROP);
        w = s.x + s.w - x;
      } else w = clamp(s.w + dx, MIN_CROP, d.w - s.x);
      if (top) {
        y = clamp(s.y + dy, 0, s.y + s.h - MIN_CROP);
        h = s.y + s.h - y;
      } else h = clamp(s.h + dy, MIN_CROP, d.h - s.y);
    }
    this.setState({ crop: { x, y, w, h } });
  };

  private drawStart = (x: number, y: number) => {
    this.setState((st) => ({ strokes: [...st.strokes, { color: st.color, pts: [[x, y]] }] }));
  };

  private drawMove = (dx: number, dy: number) => {
    this.setState((st) => {
      const strokes = st.strokes.slice();
      const last = strokes[strokes.length - 1];
      if (!last) return null;
      const [x0, y0] = last.pts[0];
      strokes[strokes.length - 1] = { ...last, pts: [...last.pts, [x0 + dx, y0 + dy]] };
      return { strokes };
    });
  };

  /** 앱: PanResponder */
  private makePan = (start: (x: number, y: number) => void, move: (dx: number, dy: number) => void): PanResponderInstance =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => start(e.nativeEvent.locationX, e.nativeEvent.locationY),
      onPanResponderMove: (_e, g) => move(g.dx, g.dy),
      onPanResponderRelease: () => {
        this.grab = null;
      },
    });

  private cropPan = this.makePan(this.cropStart, this.cropMove);
  private drawPan = this.makePan(this.drawStart, this.drawMove);

  /** 웹: 마우스·터치 모두 pointer 이벤트로 받는다 (PanResponder는 웹에서 끌기가 불안정) */
  private webPointer = (start: (x: number, y: number) => void, move: (dx: number, dy: number) => void) => (node: unknown) => {
    const el = node as HTMLElement | null;
    if (!el || Platform.OS !== 'web' || (el as unknown as { _rcBound?: boolean })._rcBound) return;
    (el as unknown as { _rcBound?: boolean })._rcBound = true;
    el.style.touchAction = 'none';
    let origin: { x: number; y: number } | null = null;
    el.addEventListener('pointerdown', (e) => {
      const r = el.getBoundingClientRect();
      origin = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
      start(e.clientX - r.left, e.clientY - r.top);
    });
    el.addEventListener('pointermove', (e) => {
      if (origin) move(e.clientX - origin.x, e.clientY - origin.y);
    });
    const end = () => {
      origin = null;
      this.grab = null;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  };

  private cropRef = this.webPointer(this.cropStart, this.cropMove);
  private drawRef = this.webPointer(this.drawStart, this.drawMove);

  render() {
    const { uri, mode, busy, crop, strokes, color } = this.state;
    if (!uri) return null;
    const d = this.disp();
    const title = mode === 'crop' ? '자르기' : mode === 'draw' ? '그리기' : '';

    return (
      <View style={styles.root}>
        <View style={styles.top}>
          <Pressable
            onPress={() => (mode === 'view' ? this.close(undefined) : this.setState({ mode: 'view', strokes: [] }))}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={mode === 'view' ? '편집 취소' : '편집 단계 취소'}
          >
            <Icon name="chevron-left" size={30} color={colors.white2} />
          </Pressable>
          <Txt style={styles.title}>{title}</Txt>
          {mode === 'view' ? (
            <Pressable onPress={this.finish} hitSlop={12} accessibilityRole="button" accessibilityLabel="편집 완료">
              <Txt style={styles.done}>완료</Txt>
            </Pressable>
          ) : (
            <Pressable
              onPress={mode === 'crop' ? this.confirmCrop : this.confirmDraw}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={mode === 'crop' ? '자르기 적용' : '그리기 적용'}
            >
              <Icon name="check" size={28} color={colors.white2} />
            </Pressable>
          )}
        </View>

        <View style={styles.area} onLayout={this.onArea}>
          {d && (
            <View style={{ position: 'absolute', left: d.x, top: d.y + 12, width: d.w, height: d.h }}>
              <View ref={this.shot} collapsable={false} style={{ width: d.w, height: d.h }}>
                <Image source={{ uri }} style={{ width: d.w, height: d.h }} resizeMode="stretch" />
                <Svg style={StyleSheet.absoluteFill} width={d.w} height={d.h} pointerEvents="none">
                  {strokes.map((st, i) => (
                    <Path
                      key={i}
                      d={pathOf(st.pts)}
                      stroke={st.color}
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  ))}
                </Svg>
              </View>

              {mode === 'crop' && (
                <View
                  ref={this.cropRef}
                  style={StyleSheet.absoluteFill}
                  {...(Platform.OS === 'web' ? {} : this.cropPan.panHandlers)}
                >
                  {/* 자르기 바깥은 어둡게 */}
                  <View pointerEvents="none" style={[styles.dim, { left: 0, top: 0, width: d.w, height: crop.y }]} />
                  <View
                    pointerEvents="none"
                    style={[styles.dim, { left: 0, top: crop.y + crop.h, width: d.w, height: d.h - crop.y - crop.h }]}
                  />
                  <View pointerEvents="none" style={[styles.dim, { left: 0, top: crop.y, width: crop.x, height: crop.h }]} />
                  <View
                    pointerEvents="none"
                    style={[styles.dim, { left: crop.x + crop.w, top: crop.y, width: d.w - crop.x - crop.w, height: crop.h }]}
                  />
                  <View
                    pointerEvents="none"
                    style={[styles.cropBox, { left: crop.x, top: crop.y, width: crop.w, height: crop.h }]}
                  >
                    <View style={[styles.corner, { left: -3, top: -3, borderLeftWidth: 4, borderTopWidth: 4 }]} />
                    <View style={[styles.corner, { right: -3, top: -3, borderRightWidth: 4, borderTopWidth: 4 }]} />
                    <View style={[styles.corner, { left: -3, bottom: -3, borderLeftWidth: 4, borderBottomWidth: 4 }]} />
                    <View style={[styles.corner, { right: -3, bottom: -3, borderRightWidth: 4, borderBottomWidth: 4 }]} />
                  </View>
                </View>
              )}
              {mode === 'draw' && (
                <View
                  ref={this.drawRef}
                  style={StyleSheet.absoluteFill}
                  {...(Platform.OS === 'web' ? {} : this.drawPan.panHandlers)}
                />
              )}
            </View>
          )}
          {(busy || !d) && <ActivityIndicator style={StyleSheet.absoluteFill} color={colors.white2} />}
        </View>

        <View style={styles.bottom}>
          {mode === 'view' && (
            <View style={styles.tools}>
              <Tool icon="crop" label="자르기" onPress={this.startCrop} />
              <Tool icon="rotate-left" label="회전" onPress={this.rotate} />
              <Tool icon="pen" label="그리기" onPress={() => this.setState({ mode: 'draw', strokes: [] })} />
            </View>
          )}
          {mode === 'crop' && <Txt style={styles.hint}>모서리를 끌어 남길 부분을 정해주세요.</Txt>}
          {mode === 'draw' && (
            <View style={styles.tools}>
              {PEN_COLORS.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => this.setState({ color: c })}
                  accessibilityRole="button"
                  accessibilityLabel={`펜 색 ${c}`}
                  style={[styles.swatch, { backgroundColor: c }, color === c && styles.swatchOn]}
                />
              ))}
              <Pressable
                onPress={() => this.setState((st) => ({ strokes: st.strokes.slice(0, -1) }))}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="마지막 선 지우기"
              >
                <Icon name="undo" size={26} color={colors.white2} />
              </Pressable>
            </View>
          )}
        </View>
      </View>
    );
  }
}

function Tool({ icon, label, onPress }: { icon: 'crop' | 'rotate-left' | 'pen'; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.tool} accessibilityRole="button" accessibilityLabel={label}>
      <Icon name={icon} size={28} color={colors.white2} />
      <Txt style={styles.toolLabel}>{label}</Txt>
    </Pressable>
  );
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function pathOf(pts: [number, number][]) {
  if (!pts.length) return '';
  const [first, ...rest] = pts;
  // 점 하나만 찍어도 보이도록
  if (!rest.length) return `M${first[0]} ${first[1]} l0.1 0`;
  return `M${first[0]} ${first[1]}` + rest.map(([x, y]) => ` L${x} ${y}`).join('');
}

/** 웹: 원본 해상도 canvas에 사진과 선을 함께 그려 data URI로 */
function drawOnCanvas(uri: string, natural: { w: number; h: number }, strokes: Stroke[], k: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = natural.w;
      canvas.height = natural.h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('no canvas'));
      ctx.drawImage(img, 0, 0, natural.w, natural.h);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4 * k;
      for (const st of strokes) {
        ctx.strokeStyle = st.color;
        ctx.beginPath();
        st.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k)));
        if (st.pts.length === 1) ctx.lineTo(st.pts[0][0] * k + 0.1, st.pts[0][1] * k);
        ctx.stroke();
      }
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = reject;
    img.src = uri;
  });
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#000', zIndex: 1000 },
  top: {
    height: 64,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontFamily: fonts.bold, fontSize: 18, color: colors.white2 },
  done: { fontFamily: fonts.bold, fontSize: 17, color: colors.white2 },
  area: { flex: 1, overflow: 'hidden' },
  dim: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.55)' },
  cropBox: { position: 'absolute', borderWidth: 1, borderColor: colors.white2 },
  corner: { position: 'absolute', width: 22, height: 22, borderColor: colors.white2 },
  bottom: { height: 120, justifyContent: 'center', paddingBottom: 12 },
  tools: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' },
  tool: { alignItems: 'center', gap: 6, minWidth: 64 },
  toolLabel: { fontFamily: fonts.medium, fontSize: 12, color: colors.white2 },
  hint: { fontFamily: fonts.medium, fontSize: 13, color: '#BDBDBD', textAlign: 'center' },
  swatch: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: 'transparent' },
  swatchOn: { borderColor: colors.white2, transform: [{ scale: 1.15 }] },
});
