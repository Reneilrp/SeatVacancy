console.log("--- THE SERVER IS TRYING TO START ---");

require("dotenv").config();

const express = require("express");
const mqtt = require("mqtt");
const cors = require("cors");

console.log("--- LIBRARIES LOADED SUCCESSFULLY ---");

const serverPort = Number(process.env.SERVER_PORT ?? "3000");
if (!Number.isInteger(serverPort) || serverPort < 1 || serverPort > 65535) {
  throw new Error(`Invalid SERVER_PORT value: ${process.env.SERVER_PORT}`);
}

const SERVER_HOST = process.env.SERVER_HOST ?? "0.0.0.0";
const MQTT_BROKER_URL = process.env.MQTT_BROKER_URL ?? "mqtt://broker.hivemq.com";
const MQTT_USERNAME = process.env.MQTT_USERNAME;
const MQTT_PASSWORD = process.env.MQTT_PASSWORD;
const MQTT_TOPIC = process.env.MQTT_TOPIC ?? "epic_lab/seats/+";
const SERVER_PUBLIC_URL = (process.env.SERVER_PUBLIC_URL ?? `http://localhost:${serverPort}`).replace(
  /\/+$/,
  ""
);

const app = express();
app.use(cors());
app.use(express.json());

const client = mqtt.connect(MQTT_BROKER_URL, {
  username: MQTT_USERNAME,
  password: MQTT_PASSWORD,
});

let seats = { seat1: 0, seat2: 0, seat3: 0 };
const seatIdPattern = /^seat\d+$/;

const parseSeatStatus = (rawStatus) => {
  if (rawStatus === true || rawStatus === 1 || rawStatus === "1" || rawStatus === "true") {
    return 1;
  }
  if (rawStatus === false || rawStatus === 0 || rawStatus === "0" || rawStatus === "false") {
    return 0;
  }
  throw new Error(`Invalid seat status value: ${String(rawStatus)}`);
};

const parseSeatUpdate = (topic, message) => {
  const data = JSON.parse(message.toString());

  if (!data || typeof data !== "object") {
    throw new Error("MQTT payload must be a JSON object");
  }

  const topicSeatId = topic.split("/").pop()?.trim().toLowerCase() ?? "";
  const payloadSeatId =
    typeof data.seatId === "string" ? data.seatId.trim().toLowerCase() : "";
  const seatId = payloadSeatId || topicSeatId;

  if (!seatIdPattern.test(seatId)) {
    throw new Error(`Invalid seatId: ${data.seatId ?? topicSeatId}`);
  }

  if (payloadSeatId && payloadSeatId !== topicSeatId) {
    throw new Error(
      `seatId mismatch between topic and payload (${topicSeatId} vs ${payloadSeatId})`
    );
  }

  const status = parseSeatStatus(data.status);
  return { seatId, status };
};

client.on("connect", () => {
  console.log("✅ Connected to HiveMQ (The Cloud)");
  client.subscribe(MQTT_TOPIC, (error) => {
    if (error) {
      console.log("❌ Failed to subscribe to topic:", MQTT_TOPIC, error.message);
      return;
    }
    console.log("📡 Listening to MQTT topic:", MQTT_TOPIC);
  });
});

client.on("error", (error) => {
  console.log("❌ MQTT connection error:", error.message);
});

client.on("message", (topic, message) => {
  try {
    const update = parseSeatUpdate(topic, message);
    seats[update.seatId] = update.status;
    console.log("🪑 Seat updated:", update);
  } catch (error) {
    console.log("❌ Error reading message:", error.message);
  }
});

app.get("/seats", (req, res) => {
  console.log("📱 Phone is asking for seat data...");
  res.json(seats);
});

app.listen(serverPort, SERVER_HOST, () => {
  console.log(`🚀 Server running on ${SERVER_HOST}:${serverPort}`);
  console.log(`👉 Check this on your phone: ${SERVER_PUBLIC_URL}/seats`);
});
