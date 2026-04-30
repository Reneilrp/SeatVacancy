#include <Arduino.h>
#include <ArduinoJson.h>
#include <PubSubClient.h>
#include <WiFi.h>

// 1. NETWORK SETTINGS
const char *WIFI_SSID = "JUYO1226";
const char *WIFI_PASSWORD = "111111111";
const char *MQTT_BROKER = "broker.hivemq.com";
const int MQTT_PORT = 1883; 

// 2. PIN ASSIGNMENTS
const int numSensors = 3;
const int sensorPins[numSensors] = {4, 18, 22}; // Seat 1, 2, 3
const char *seatIds[numSensors] = {"seat1", "seat2", "seat3"};

// 3. LOGIC SETTINGS
#define DETECTED_STATE LOW // IR sensors output LOW when blocked
const unsigned long DEBOUNCE_DELAY = 35;

// 4. STATE TRACKING
bool stableStates[numSensors];
bool lastReadStates[numSensors];
unsigned long lastDebounceTimes[numSensors];

WiFiClient wifiClient;
PubSubClient mqttClient(wifiClient);

bool isSeatOccupied(bool state)
{
    return state == DETECTED_STATE;
    
}

void connectWifi()
{
    if (WiFi.status() == WL_CONNECTED)
    {
        return;
    }

    Serial.print("Connecting to Wi-Fi");
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    while (WiFi.status() != WL_CONNECTED)
    {
        delay(500);
        Serial.print(".");
    }
    Serial.println();
    Serial.print("Wi-Fi connected. IP: ");
    Serial.println(WiFi.localIP());
}

String buildClientId()
{
    uint64_t chipId = ESP.getEfuseMac();
    return "seat-vacancy-" + String(static_cast<uint32_t>(chipId), HEX);
}

void connectMqtt()
{
    if (mqttClient.connected())
    {
        return;
    }

    while (!mqttClient.connected())
    {
        String clientId = buildClientId();
        Serial.print("Connecting to MQTT broker...");
        if (mqttClient.connect(clientId.c_str()))
        {
            Serial.println("connected.");
            return;
        }

        Serial.print("failed, rc=");
        Serial.print(mqttClient.state());
        Serial.println(". Retrying in 1s...");
        delay(1000);
    }
}

void publishSeatState(int seatIndex, bool occupied)
{
    if (!mqttClient.connected())
    {
        return;
    }

    StaticJsonDocument<128> doc;
    doc["seatId"] = seatIds[seatIndex];
    doc["status"] = occupied ? 1 : 0;

    char payload[128];
    serializeJson(doc, payload, sizeof(payload));

    char topic[64];
    snprintf(topic, sizeof(topic), "epic_lab/seats/%s", seatIds[seatIndex]);

    bool published = mqttClient.publish(topic, payload, true);

    Serial.print("MQTT publish ");
    Serial.print(topic);
    Serial.print(" => ");
    Serial.print(payload);
    Serial.println(published ? " [OK]" : " [FAILED]");
}

void setup()
{
    Serial.begin(115200);
    delay(1000);
    Serial.println("--- LabTrack 3-Sensor MQTT Publisher ---");

    for (int i = 0; i < numSensors; i++)
    {
        pinMode(sensorPins[i], INPUT_PULLUP);
        bool current = digitalRead(sensorPins[i]);
        stableStates[i] = current;
        lastReadStates[i] = current;
        lastDebounceTimes[i] = millis();
    }

    mqttClient.setServer(MQTT_BROKER, MQTT_PORT);
    connectWifi();
    connectMqtt();

    for (int i = 0; i < numSensors; i++)
    {
        publishSeatState(i, isSeatOccupied(stableStates[i]));
    }
}

void loop()
{
    connectWifi();
    connectMqtt();
    mqttClient.loop();

    unsigned long now = millis();
    for (int i = 0; i < numSensors; i++)
    {
        bool currentReading = digitalRead(sensorPins[i]);

        if (currentReading != lastReadStates[i])
        {
            lastReadStates[i] = currentReading;
            lastDebounceTimes[i] = now;
        }

        if ((now - lastDebounceTimes[i]) > DEBOUNCE_DELAY && currentReading != stableStates[i])
        {
            stableStates[i] = currentReading;
            bool occupied = isSeatOccupied(stableStates[i]);

            Serial.print(seatIds[i]);
            Serial.print(": ");
            Serial.println(occupied ? "[OCCUPIED]" : "[VACANT]");

            publishSeatState(i, occupied);
        }
    }
}
