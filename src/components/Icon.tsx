import { useState } from 'react';
import Svg, { Defs, FeGaussianBlur, Filter, G, Path } from 'react-native-svg';

/** Figma에서 쓰인 Material 계열 아이콘을 SVG로 옮긴 것 (24×24 기준) */
// 점 세 개처럼 원래 채워진 모양만 채움으로 둔다
const filled: Record<string, string> = {
  play: 'M8 5v14l11-7z',
  more: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
};

/** 앱 아이콘은 모두 같은 굵기의 선(외곽선) 아이콘으로 통일한다 */
const stroked: Record<string, string> = {
  'chevron-left': 'M15 5.5 8.5 12l6.5 6.5',
  'chevron-right': 'M9 5.5 15.5 12 9 18.5',
  'chevron-up': 'M5.5 15 12 8.5l6.5 6.5',
  check: 'M4.5 12.5 9.5 17.5 19.5 7',
  close: 'M6 6l12 12M18 6 6 18',
  bell: 'M6 8.5a6 6 0 1 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5zM10 20.5a2.2 2.2 0 0 0 4 0',
  filter: 'M3.5 4.5h17L14 12.6v6.4l-4 2v-8.4z',
  'reply-arrow': 'M6 4v8a3 3 0 0 0 3 3h10.5M15.5 11l4 4-4 4',
  attachment: 'M20.5 11.5 12 20a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.85 1.85 0 0 1-2.6-2.6L14.6 7',
  chat: 'M20.5 15a2 2 0 0 1-2 2H7.5l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2zM8 8h8M8 12h5',
  mood: 'M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19zM8 14.5s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  camera:
    'M14.5 4h-5L7.5 6.5H4.5a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2V8.5a2 2 0 0 0-2-2h-3zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  notice: 'M3.5 10.5 19 5.5v13l-15.5-5zM11 15.5a3 3 0 1 1-5.6-1.5',
  lock: 'M5.5 11h13v10h-13zM8 11V7.5a4 4 0 0 1 8 0V11',
  edit: 'M12 20h8.5M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z',
  archive: 'M3 4h18v5H3zM5 9v10a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V9M10 13h4',
  plus: 'M12 3v18M3 12h18',
  menu: 'M4 6.5h16M4 12h16M4 17.5h16',
  send: 'M21.5 2.5 10.5 13.5M21.5 2.5l-7 19-4-8-8-4z',
  'chat-outline': 'M4 19.5l1.2-3.6A8 8 0 1 1 8.4 19z',
  calendar: 'M4 6.5h16v13.5H4zM4 10.5h16M8.5 3.5v5M15.5 3.5v5',
  image: 'M4 4h16v16H4zM4 16l4.5-4.5 4 4 2.5-2.5L20 18M15 8.5h.01',
  video: 'M3 6.5h12v11H3zM15 10.5l6-3.5v10l-6-3.5',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21',
  crop: 'M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14',
  'rotate-left': 'M3 12a9 9 0 1 0 2.64-6.36L3 8.3M3 3.5v4.8h4.8',
  pen: 'M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z',
  undo: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
};

export type IconName = keyof typeof filled | keyof typeof stroked;

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** 배경 그림 위에서 잘 보이도록 아이콘 둘레에 옅은 그림자 (Figma 서클 상단바 아이콘) */
  shadow?: boolean;
}

function Shape({ name, color, strokeWidth }: { name: IconName; color: string; strokeWidth: number }) {
  if (name in stroked) {
    return (
      <Path d={stroked[name]} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    );
  }
  return <Path d={filled[name]} fill={color} />;
}

let shadowSeq = 0;

export function Icon({ name, size = 24, color = '#000', strokeWidth = 1.8, shadow = false }: Props) {
  const [id] = useState(() => `icon-shadow-${++shadowSeq}`);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={shadow ? { overflow: 'visible' } : undefined}>
      {shadow && (
        <>
          <Defs>
            <Filter id={id} x="-50%" y="-50%" width="200%" height="200%">
              <FeGaussianBlur stdDeviation={1.1} />
            </Filter>
          </Defs>
          <G filter={`url(#${id})`} opacity={0.55}>
            <Shape name={name} color="#000" strokeWidth={strokeWidth + 0.6} />
          </G>
        </>
      )}
      <Shape name={name} color={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}
