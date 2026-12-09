"use client";

import { useId, useState } from "react";
import { describeRepresentativeRole } from "../lib/role-responsibilities";

export default function RepresentativeRole({ title }: { title: string }) {
  const id = useId();
  const description = describeRepresentativeRole(title);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hover || focused || pinned;

  if (!description) return <p className="representatives-role">{title}</p>;

  function clear() {
    setHover(false);
    setFocused(false);
    setPinned(false);
  }

  return <div className="representatives-role-help"
    onPointerEnter={event => { if (event.pointerType === "mouse") setHover(true); }}
    onPointerLeave={() => setHover(false)}>
    <button className="representatives-role representatives-role-trigger" type="button"
      aria-describedby={id} aria-controls={id} aria-expanded={open}
      onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setFocused(true); }}
      onBlur={clear}
      onClick={() => { if (pinned) clear(); else setPinned(true); }}
      onKeyDown={event => { if (event.key === "Escape") clear(); }}>
      {title} <span aria-hidden="true">ⓘ</span>
    </button>
    <div id={id} role="tooltip" className="representatives-role-tooltip" hidden={!open}>{description}</div>
  </div>;
}
