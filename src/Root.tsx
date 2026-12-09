import { Composition } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Ad } from "./Ad";
import { ChannelPowerAd } from "./ChannelPowerAd";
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
        if (sceneType === "ad") {
          return (
            <Composition
              key={scene.id}
              id={scene.id}
              component={Ad}
              durationInFrames={scene.durationInSeconds * FPS}
              fps={FPS}
              width={1080}
              height={1920}
              defaultProps={{
                title: scene.title,
                color: scene.color,
                bgFrom: scene.bgFrom,
                bgTo: scene.bgTo,
              }}
            />
          );
        }
        return (
          <Composition
            key={scene.id}
            id={scene.id}
            component={HelloWorld}
            durationInFrames={scene.durationInSeconds * FPS}
            fps={FPS}
            width={1080}
            height={1920}
            defaultProps={{
              titleText: scene.title,
              titleColor: scene.color,
              bgFrom: scene.bgFrom,
              bgTo: scene.bgTo,
            }}
          />
        );
      })}
    </>
  );
};
