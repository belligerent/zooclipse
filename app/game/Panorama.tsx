import { useRef, useState } from "react";
import { Icon } from "../Insignia";

function sceneUrl(image: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/scenes/${image}.webp`;
}

const illustrations: Record<string, string> = {
  start: "desk",
  desk_window: "desk",
  desk_stare: "desk",
  desk_manual: "desk",
  desk_monitor: "desk_monitor",
  desk_roster: "desk",
  desk_door: "desk",
  rabbit_entry: "rabbit-entry-v4",
  rabbit_laugh_check: "rabbit-entry-v4",
  rabbit_bench: "rabbit-entry-v4",
  rabbit_black_staff: "rabbit-entry-v4",
  elephant_entry: "elephant_entry",
  elephant_rail: "elephant_rail",
  drink_shop: "drink_shop",
  drink_offer: "drink_shop",
  guard_booth: "guard_booth",
  guard_copy: "guard_booth",
  guard_phone: "guard_phone",
  lion_camera: "lion_camera",
  lion_quiz: "lion_quiz",
  lion_roar: "lion_roar",
  office_door: "office_door",
  office_lamp: "office_lamp",
  office_warm: "office_warm",
  aquarium_entry: "aquarium_entry",
  mirror_steps: "mirror_steps",
  mirror_chen: "mirror_chen",
  mirror_jellyfish: "mirror_jellyfish",
  dome_archive: "dome_archive",
  dome_timeline: "dome_archive",
  dome_switch: "dome_switch",
  eclipse_zenith: "eclipse_zenith",
  eclipse_voice: "eclipse_voice",
  eclipse_memory: "eclipse_voice",
  eclipse_orders: "eclipse_orders",
  eclipse_return: "eclipse_return",
  end_take_moon: "end_take_moon",
  end_co_eclipse: "end_co_eclipse_break",
};

// 尾镜放在结局正文之后，避免提前露出关键细节。
const epilogues: Record<string, string> = {
  end_dawn: "end_dawn",
  end_fifth_lion: "end_fifth_lion",
  end_eclipse_loss: "end_eclipse_loss",
  end_rabbit_laugh: "end_rabbit_laugh",
  end_goat: "end_goat",
  end_fake_shift: "end_fake_shift",
  end_lights_out: "end_lights_out",
  end_red_shift: "end_red_shift",
  end_borrowed_pen: "end_borrowed_pen",
  end_wake_moon: "end_wake_moon",
  end_co_eclipse: "end_co_eclipse",
};

const guardPhotos = [
  {
    image: "guard-photo-clear",
    alt: "三名守卫在象栏前合影，三张脸都很清晰",
    text: "中间的老人袖口系着一截蓝布。和窗扣上的那截一模一样。",
  },
  {
    image: "guard-photo-faces",
    alt: "两侧守卫的脸模糊了，帽檐和制服的纽扣依然清晰",
    text: "我记得，刚才还能看清另外两个人的脸。",
  },
  {
    image: "guard-photo-alone",
    alt: "合影里只剩老周，袖口的蓝布还在",
    text: "老人独自站在象栏前。他身后的铁栏，一根不少。",
  },
];

function GuardPhoto() {
  const viewer = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const photo = guardPhotos[index];
  return (
    <>
      <button className="hud-btn scene-photo" aria-haspopup="dialog"
        onClick={() => viewer.current?.showModal()}>查看合影</button>
      <dialog className="scene-viewer photo-viewer" ref={viewer} aria-label="象栏前的旧合影"
        onClose={() => setIndex(i => Math.min(i + 1, guardPhotos.length - 1))}
        onClick={() => viewer.current?.close()}>
        <img key={photo.image} src={sceneUrl(photo.image)} alt={photo.alt} />
        <p>{photo.text}</p>
        <button className="hud-btn">关闭</button>
      </dialog>
    </>
  );
}

export function Panorama({ id, title, epilogue = false }: { id: string; title: string; epilogue?: boolean }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const art = (epilogue ? epilogues : illustrations)[id];
  if (!art) return null;
  const src = sceneUrl(art);
  return (
    <>
      <div className={`panorama scene-${art}`}>
        <button className="scene-open" onClick={() => viewer.current?.showModal()}
          aria-label={`查看完整插画 · ${title}`} title="查看完整插画">
          <span className="scene-bleed" style={{ backgroundImage: `url(${src})` }} aria-hidden />
          <img key={art} className="scene-image" alt="" src={src} />
          <Icon name="expand" />
        </button>
        {/* 切换到留声匣特写时仍在守卫亭，沿用同一次查看记录。 */}
        {(id === "guard_booth" || id === "guard_copy" || id === "guard_phone") && <GuardPhoto />}
      </div>
      <dialog className="scene-viewer" ref={viewer} aria-label={title} onClick={() => viewer.current?.close()}>
        <img src={src} alt={title} />
        <button className="hud-btn">关闭</button>
      </dialog>
    </>
  );
}
