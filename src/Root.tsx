import { Composition } from "remotion";
import { SmartVisualScene } from "./SmartVisualScene";
import { ChannelPowerAd } from "./ChannelPowerAd";
import { StudioProductAd } from "./StudioProductAd";
import { IdeaToFilmAd } from "./IdeaToFilmAd";
import { InternetExplainer } from "./InternetExplainer";
import scenesData from "../scenes.json";
import { selectOutputDirection } from "./visual/output-director.cjs";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {scenesData.scenes.map((scene) => {
        const sceneType = "type" in scene ? scene.type : undefined;
        if (sceneType === "explainer") {
          return (
            <Composition
              key={scene.id}
              id={scene.id}
              component={InternetExplainer}
              durationInFrames={scene.durationInSeconds * FPS}
              fps={FPS}
              width={1080}
              height={1920}
              defaultProps={{
                ...selectOutputDirection(`${scene.title} ${scene.subtitle}`, "narrationScript" in scene ? scene.narrationScript : ""),
              }}
            />
          );
        }
        if (sceneType === "idea-to-film-ad") {
          return (
            <Composition key={scene.id} id={scene.id} component={IdeaToFilmAd}
              durationInFrames={scene.durationInSeconds * FPS} fps={FPS} width={1080} height={1920} />
          );
        }
        if (sceneType === "studio-ad") {
          return (
            <Composition
              key={scene.id}
              id={scene.id}
              component={StudioProductAd}
              durationInFrames={scene.durationInSeconds * FPS}
              fps={FPS}
              width={1080}
              height={1920}
            />
          );
        }
        if (sceneType === "channel-ad") {
          return (
            <Composition
              key={scene.id}
              id={scene.id}
              component={ChannelPowerAd}
              durationInFrames={scene.durationInSeconds * FPS}
              fps={FPS}
              width={1080}
              height={1920}
            />
          );
        }
        const direction = selectOutputDirection(
          `${scene.title} ${scene.subtitle}`,
          "script" in scene ? scene.script : "narrationScript" in scene ? scene.narrationScript : "",
        );
        return (
          <Composition
            key={scene.id}
            id={scene.id}
            component={SmartVisualScene}
            durationInFrames={scene.durationInSeconds * FPS}
            fps={FPS}
            width={1080}
            height={1920}
            defaultProps={{
              title: scene.title,
              subtitle: scene.subtitle,
              accent: scene.color,
              ...direction,
            }}
          />
        );
      })}
      <Composition
        id="visual-cue-smoke-test"
        component={SmartVisualScene}
        durationInFrames={90}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          title: "الخادم يستقبل الطلب",
          subtitle: "اختبار ظهور الرسم التوضيحي مع توقيت الكلام",
          accent: "#63E6BE",
          ...selectOutputDirection("الخادم والراوتر في شبكة الإنترنت", "الخادم يستقبل الطلب والراوتر يمرر البيانات"),
        }}
      />
    </>
  );
};
