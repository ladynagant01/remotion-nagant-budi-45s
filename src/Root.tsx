import { MyComposition } from "./Composition";
import { SceneComposition } from "./Scene";
import { HelloLadyComposition } from "./HelloLady";
import { ScrollTrapComposition } from "./VerticalScrollTrap";
import { WaTanpaSimpanComposition } from "./WaTanpaSimpan";
import { WaTanpaSimpanV2Composition } from "./WaTanpaSimpanV2";
import { WaTanpaSimpanV3Composition } from "./WaTanpaSimpanV3";
import { NaganBudiComposition } from "./videos/naganbudi/NaganBudi";
import { NaganBudiDebugComposition } from "./videos/naganbudi/Debug";
import { SalinTeksFoto3DComposition } from "./videos/salinteks3d/SalinTeksFoto3D";
import { SalinTeksFotoComposition } from "./SalinTeksFoto";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <SceneComposition />
      <HelloLadyComposition />
      <ScrollTrapComposition />
      <WaTanpaSimpanComposition />
      <WaTanpaSimpanV2Composition />
      <WaTanpaSimpanV3Composition />
      <NaganBudiComposition />
      <NaganBudiDebugComposition />
      <SalinTeksFotoComposition />
      <SalinTeksFoto3DComposition />
    </>
  );
};
