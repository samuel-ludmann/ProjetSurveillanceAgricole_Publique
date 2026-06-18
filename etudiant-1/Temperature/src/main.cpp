#include <lmic.h>
#include <hal/hal.h>
#include <SPI.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <SHT31.h>
#include <esp_sleep.h>

// --- CONFIG ECRAN (Heltec V2) ---
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET 16
#define OLED_SDA 4
#define OLED_SCL 15
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// --- BUS I2C POUR LE SHT30 ---
TwoWire I2CBUS = TwoWire(1);
SHT31 sht30(0x44, &I2CBUS);

// --- STOCKAGE DU DEVEUI ---
char deveuiStr[24];

// --- LORAWAN (TTN) ---
static const u1_t PROGMEM APPEUI[8] = {0,0,0,0,0,0,0,0};
void os_getArtEui(u1_t *buf) { memcpy_P(buf, APPEUI, 8); }

void os_getDevEui(u1_t *buf) {
    uint64_t chipid = ESP.getEfuseMac();
    for (int i = 0; i < 8; i++) buf[i] = (chipid >> (8 * i)) & 0xFF;
}

static const u1_t PROGMEM APPKEY[16] =
 {0x98,0x84,0x42,0xC8,0x0F,0x29,0x0D,0x34,0xBE,0xF1,0xF9,0x78,0x9D,0x2F,0x6A,0x34};
void os_getDevKey(u1_t *buf) { memcpy_P(buf, APPKEY, 16); }

const lmic_pinmap lmic_pins = {
    .nss = 18,
    .rxtx = LMIC_UNUSED_PIN,
    .rst = 14,
    .dio = {26, 35, 34},
};

// =========================================================
// ENVOI DES DONNÉES
// =========================================================
osjob_t sendjob;

void lcdWrite(String msg)
{
    display.clearDisplay();
    display.setCursor(0, 0);
    display.println(msg);
    display.display();
}


void do_send(osjob_t *j)
{
    if (LMIC.opmode & OP_TXRXPEND) return;

    // Lecture capteur
    sht30.read();
    delay(20);

    float temperature = sht30.getTemperature();
    float humidite = sht30.getHumidity();

    if (isnan(temperature) || isnan(humidite)) {
        temperature = 0;
        humidite = 0;
    }

    Serial.print("Temp: ");
    Serial.print(temperature);
    Serial.print(" °C  |  Hum: ");
    Serial.print(humidite);
    Serial.println(" %");

    uint16_t t = temperature * 100;
    uint16_t h = humidite * 100;

    uint8_t payload[8];
    payload[0] = 0x01; payload[1] = 0x02;
    payload[2] = t >> 8; payload[3] = t & 0xFF;
    payload[4] = 0x02; payload[5] = 0x02;
    payload[6] = h >> 8; payload[7] = h & 0xFF;

    LMIC_setTxData2(1, payload, sizeof(payload), 0);
}

// =========================================================
// EVENTS LMIC
// =========================================================
void onEvent(ev_t ev)
{
    switch (ev)
    {
    case EV_JOINED:
        Serial.println("Connecté à TTN !");
        LMIC_setLinkCheckMode(0);
        do_send(&sendjob);
        break;

    case EV_TXCOMPLETE:
        Serial.println("Envoi OK");

        // Éteindre l'écran avant de dormir
        display.clearDisplay();
        display.display();
        display.ssd1306_command(SSD1306_DISPLAYOFF);

        delay(200);

        // Mise en veille 5 minutes
        Serial.println("Mise en veille 5 minutes...");
        esp_sleep_enable_timer_wakeup(5 * 60 * 1000000ULL);
        esp_deep_sleep_start();
        break;
    }
}

// =========================================================
// SETUP
// =========================================================
void setup()
{
    Serial.begin(115200);

    bool wokeFromSleep = (esp_sleep_get_wakeup_cause() == ESP_SLEEP_WAKEUP_TIMER);

    // --- ECRAN OLED ---
    pinMode(OLED_RESET, OUTPUT);
    digitalWrite(OLED_RESET, LOW); delay(50);
    digitalWrite(OLED_RESET, HIGH);

    Wire.begin(OLED_SDA, OLED_SCL);
    display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);

    // --- DevEUI ---
    u1_t deveui[8];
    os_getDevEui(deveui);

    sprintf(deveuiStr,"%02X%02X%02X%02X%02X%02X%02X%02X",
            deveui[7],deveui[6],deveui[5],deveui[4],
            deveui[3],deveui[2],deveui[1],deveui[0]);

    if (!wokeFromSleep) {
        // Affichage DevEUI pendant 1 minute
        lcdWrite(String("DevEUI:\n") + deveuiStr);
        Serial.print("DevEUI: ");
        Serial.println(deveuiStr);
        delay(60000);
    }

    // Éteindre l'écran
    display.clearDisplay();
    display.display();
    display.ssd1306_command(SSD1306_DISPLAYOFF);

    // --- SHT30 ---
    I2CBUS.begin(21, 22, 100000);
    sht30.begin();

    // --- LORAWAN ---
    os_init();
    LMIC_reset();
    LMIC_setAdrMode(0);
    LMIC_setLinkCheckMode(0);
    LMIC_setDrTxpow(DR_SF7, 14);
    LMIC.dn2Dr = DR_SF9;
    LMIC_setClockError(MAX_CLOCK_ERROR * 1 / 100);

    if (wokeFromSleep) {
        Serial.println("Réveil du deep-sleep → envoi direct");
        do_send(&sendjob);
    } else {
        Serial.println("Premier démarrage → join TTN");
        LMIC_startJoining();
    }
}

void loop()
{
    os_runloop_once();
}
