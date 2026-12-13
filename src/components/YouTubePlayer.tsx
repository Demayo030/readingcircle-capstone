import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

/** 앱(안드로이드·iOS): 유튜브 플레이어를 게시물 안에 그대로 띄운다 (누르는 순간 재생) */
export function YouTubePlayer({ id }: { id: string }) {
  return (
    <WebView
      source={{ uri: `https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1` }}
      style={StyleSheet.absoluteFill}
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      allowsFullscreenVideo
      javaScriptEnabled
    />
  );
}
