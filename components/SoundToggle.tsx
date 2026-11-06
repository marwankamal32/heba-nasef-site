"use client";
import { useEffect, useState } from "react";
import { sound } from "@/lib/sound";

export default function SoundToggle({ on, off }: { on: string; off: string }) {
  const [active, setActive] = useState(false);
  useEffect(() => { setActive(sound.restore()); }, []);
  return <button type="button" className="lang" aria-pressed={active} onClick={() => { sound.set(!active); setActive(!active); }}>{active ? on : off}</button>;
}
