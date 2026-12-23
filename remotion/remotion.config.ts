import {Config} from "@remotion/cli/config";
Config.setVideoImageFormat("jpeg"); Config.setJpegQuality(96); Config.setCodec("h264");
Config.setBrowserExecutable(process.env.REMOTION_CHROME ?? null);
