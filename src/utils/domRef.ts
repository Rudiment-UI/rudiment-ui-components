/**
 * A ref to a DOM element that is passed to a JSX `ref` and to React Aria hooks. Internal.
 *
 * Use it instead of `React.RefObject<T | null>`. That is the React 19 spelling, but under
 * `@types/react` 18, where `RefObject<T>` already allows null, it is not a valid JSX `ref`. This
 * shape is valid under both, and `useRef<T>(null)` and `useObjectRef` return values that fit it.
 */
export type DomRef<T> = { current: T | null }
