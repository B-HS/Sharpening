/**
 * Lets the pointer through the empty part of a `VirtualScroll` track, so that a track over a list or a text leaves what lies under it to be pressed.
 * Only the thumb takes the pointer, and only while it shows. Goes on an element around the track.
 */
export const OVERLAY_TRACK_CLASS_NAME = '[&_.sp-virtual-track]:pointer-events-none [&_.sp-virtual-track[data-visible=true]>*]:pointer-events-auto'
