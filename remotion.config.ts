/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setConcurrency(1);
Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");
Config.setCrf(23);
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
