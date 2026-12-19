"use client";

import { publicAsset } from "../lib/pages-mode";

import { useId, useRef, useState } from "react";
import { representativePortraits } from "../lib/representative-portraits";
import "./representative-portrait.css";

export default function Portrait({ name }: { name: string }) {
  const photo = representativePortraits[name];
  const id = useId();
  const panel = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [image, setImage] = useState<string | null>(null);

  if (!photo) {
    const parts = name.split(/\s+/).filter(part => !/^(?:jr\.?|sr\.?|ii|iii|iv)$/i.test(part));
    const initials = [parts[0], parts.length > 1 ? parts.at(-1) : undefined].map(part => part?.[0] ?? "").join("");
    return <span className="representative-portrait representative-initials" aria-hidden="true">{initials}</span>;
  }

  return <>
    <button className="portrait-trigger" type="button" ref={trigger} aria-haspopup="dialog" aria-controls={id}
      aria-label={`Enlarge portrait of ${name}`} onClick={() => {
        if (!panel.current || panel.current.open) return;
        setImage(photo.largeImage ?? photo.image);
        panel.current.showModal();
      }}>
      <img className="representative-portrait" src={publicAsset(photo.image)} alt="" width={48} height={48} loading="lazy" decoding="async" />
    </button>
    <dialog className="portrait-dialog" id={id} ref={panel} aria-labelledby={`${id}-title`}
      onClick={event => { if (event.target === event.currentTarget) panel.current?.close(); }}
      onClose={() => { setImage(null); trigger.current?.focus({ preventScroll: true }); }}>
      <div className="portrait-dialog-bar">
        <h2 id={`${id}-title`}>{name}</h2>
        <button type="button" className="icon-button portrait-close" onClick={() => panel.current?.close()}>Close</button>
      </div>
      {image && <figure className="portrait-dialog-figure">
        <img className="portrait-dialog-image" src={publicAsset(image)} alt={`Portrait of ${name}`} decoding="async"
          onError={() => { if (image !== photo.image) setImage(photo.image); }} />
        <figcaption><a href={photo.source} target="_blank" rel="noreferrer">{photo.credit}</a></figcaption>
      </figure>}
    </dialog>
  </>;
}
