import { Composition } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Ad } from "./Ad";
import { InternetExplainer } from "./InternetExplainer";
import scenesData from "../scenes.json";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {scenesData.scenes.map((scene) => {
        if (scene.type === "explainer") {
          return (
            <Composition
              key={scene.id}
              id={scene.id}
              component={InternetExplainer}
              durationInFrames={scene.durationInSeconds * FPS}
              fps={FPS}
              width={1080}
              height={1920}
              defaultProps={{}}
            />
          );
        }
        if (scene.type === "ad") {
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
              subtitleText: scene.subtitle,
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
