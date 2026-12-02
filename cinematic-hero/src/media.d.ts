/** Caption tracks (WebVTT) are bundled as files; importing one yields its URL. */
declare module '*.vtt' {
  const src: string
  export default src
}
