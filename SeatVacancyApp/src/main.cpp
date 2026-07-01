#include <Arduino.h>
#include <ArduinoJson.h>
#include <PubSubClient.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>

// 1. NETWORK SETTINGS
const char *WIFI_SSID = "Krazy";
const char *WIFI_PASSWORD = "111111111";

// HiveMQ Cloud Settings
const char *MQTT_BROKER = "1ea58387cd23437d94f4e7bf6eb53307.s1.eu.hivemq.cloud";
const int MQTT_PORT = 8883;
const char *MQTT_USER = "Sheena";
const char *MQTT_PASSWORD = "Sheena123.";

// ISRG Root X1 (Let's Encrypt Root Certificate for HiveMQ Cloud)
const char* ROOT_CA = 
"-----BEGIN CERTIFICATE-----\n"
"MIIFazCCA1OgAwIBAgIRAIIQz7DSQONZRGPgu2OCiwAwDQYJKoZIhvcNAQELBQAw\n"
"TzELMAkGA1UEBhMCVVMxKTAnBgNVBAoTIEludGVybmV0IFNlY3VyaXR5IFJlc2Vh\n"
"cmNoIEdyb3VwMRUwEwYDVQQDEwxJU1JHIFJvb3QgWDEwHhcNMTUwNjA0MTEwNDM4\n"
"WhcNMzUwNjA0MTEwNDM4WjBPMQswCQYDVQQGEwJVUzEpMCcGA1UEChMgSW50ZXJu\n"
"ZXQgU2VjdXJpdHkgUmVzZWFyY2ggR3JvdXAxFTATBgNVBAMTDElTUkcgUm9vdCBY\n"
"MTCCAiIwDQYJKoZIhvcNAQEBBQADggIPADCCAgoCggIBAK3oJHP0FDfzm54rVygc\n"
"h77ct984kIxuPOZXoHj3dcKi/vVqbvYATyjb3miGbESTtrFj/RQSa78f0uoxmyF+\n"
"0TM8ukj13Xnfs7j/EvEhmkvBioZxaUpmZmyPfjxwv60pIgbz5MDmgK7iS4+3mX6U\n"
"A5/TR5d8mUgjU+g4rk8Kb4Mu0UlXjIB0ttov0DiNewNwIRt18jA8+o+u3dpjq+sW\n"
"T8KOEUt+zwvo/7V3LvSye0rgTBIlDHCNAymg4VMk7BPZ7hm/ELNKjD+Jo2FR3qyH\n"
"B5T0Y3HsLuJvW5iB4YlcNHlsdu87kGJ55tukmi8mxdAQ4Q7e2RCOFvu396j3x+UC\n"
"B5iPNgiV5+I3lg02dZ77DnKxHZu8A/lJBdiB3QW0KtZB6awBdpUKD9jf1b0SHzUv\n"
"KBds0pjBqAlkd25HN7rOrFleaJ1/ctaJxQZBKT5ZPt0m9STJEadao0xAH0ahmbWn\n"
"OlFuhjuefXKnEgV4We0+UXgVCwOPjdAvBbI+e0ocS3MFEvzG6uBQE3xDk3SzynTn\n"
"jh8BCNAw1FtxNrQHusEwMFxIt4I7mKZ9YIqioymCzLq9gwQbooMDQaHWBfEbwrbw\n"
"qHyGO0aoSCqI3Haadr8faqU9GY/rOPNk3sgrDQoo//fb4hVC1CLQJ13hef4Y53CI\n"
"rU7m2Ys6xt0nUW7/vGT1M0NPAgMBAAGjQjBAMA4GA1UdDwEB/wQEAwIBBjAPBgNV\n"
"HRMBAf8EBTADAQH/MB0GA1UdDgQWBBR5tFnme7bl5AFzgAiIyBpY9umbbjANBgkq\n"
"hkiG9w0BAQsFAAOCAgEAVR9YqbyyqFDQDLHYGmkgJykIrGF1XIpu+ILlaS/V9lZL\n"
"ubhzEFnTIZd+50xx+7LSYK05qAvqFyFWhfFQDlnrzuBZ6brJFe+GnY+EgPbk6ZGQ\n"
"3BebYhtF8GaV0nxvwuo77x/Py9auJ/GpsMiu/X1+mvoiBOv/2X/qkSsisRcOj/KK\n"
"NFtY2PwByVS5uCbMiogziUwthDyC3+6WVwW6LLv3xLfHTjuCvjHIInNzktHCgKQ5\n"
"ORAzI4JMPJ+GslWYHb4phowim57iaztXOoJwTdwJx4nLCgdNbOhdjsnvzqvHu7Ur\n"
"TkXWStAmzOVyyghqpZXjFaH3pO3JLF+l+/+sKAIuvtd7u+Nxe5AW0wdeRlN8NwdC\n"
"jNPElpzVmbUq4JUagEiuTDkHzsxHpFKVK7q4+63SM1N95R1NbdWhscdCb+ZAJzVc\n"
"oyi3B43njTOQ5yOf+1CceWxG1bQVs5ZufpsMljq4Ui0/1lvh+wjChP4kqKOJ2qxq\n"
"4RgqsahDYVvTH9w7jXbyLeiNdd8XM2w9U/t7y0Ff/9yi0GE44Za4rF2LN9d11TPA\n"
"mRGunUHBcnWEvgJBQl9nJEiU0Zsnvgc/ubhPgXRR4Xq37Z0j4r7g1SgEEzwxA57d\n"
"emyPxgcYxn/eR44/KJ4EBs+lVDR3veyJm+kXQ99b21/+jh5Xos1AnX5iItreGCc=\n"
"-----END CERTIFICATE-----\n";

// 2. PIN ASSIGNMENTS
const int numSensors = 3;
const int sensorPins[numSensors] = {4, 27, 22}; // Seat 1, 2, 3
const char *seatIds[numSensors] = {"seat1", "seat2", "seat3"};

// 3. LOGIC SETTINGS
#define DETECTED_STATE LOW // IR sensors output LOW when blocked
const unsigned long DEBOUNCE_DELAY = 35;

// 4. STATE TRACKING
bool stableStates[numSensors];
bool lastReadStates[numSensors];
unsigned long lastDebounceTimes[numSensors];

WiFiClientSecure secureClient;
PubSubClient mqttClient(secureClient);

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

    // Set the root CA for secure connection
    secureClient.setCACert(ROOT_CA);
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
        Serial.print("Connecting to HiveMQ Cloud...");
        
        // Connect with Username and Password
        if (mqttClient.connect(clientId.c_str(), MQTT_USER, MQTT_PASSWORD))
        {
            Serial.println("connected.");
            return;
        }

        Serial.print("failed, rc=");
        Serial.print(mqttClient.state());
        Serial.println(". Retrying in 2s...");
        delay(2000);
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
    Serial.println("--- LabTrack 3-Sensor HiveMQ Cloud Publisher ---");

    for (int i = 0; i < numSensors; i++)
    {
        pinMode(sensorPins[i], INPUT_PULLUP);
        bool current = digitalRead(sensorPins[i]);
        stableStates[i] = current;
        lastReadStates[i] = current;
        lastDebounceTimes[i] = millis();
    }

    // Increase buffer size for TLS/Certificates
    mqttClient.setBufferSize(512);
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
