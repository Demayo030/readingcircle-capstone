import { useLayoutEffect, useRef } from 'react';

/** 제스처 핸들러처럼 한 번 만든 함수 안에서 최신 값을 읽기 위한 ref */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}
