# QuinLED Dig-Quad v4: full flash backup

A complete 8 MB image of the controller's flash, read with `esptool` on 2026-12-25 while it still had its factory settings.

| | |
| --- | --- |
| File | `dig-quad-v4_full.bin` (8,388,608 bytes) |
| SHA-256 | `785331a1f64fe1b6f0fcd348ecd3c7f9548d79706ead0f97430de5721927f6cd` |
| Chip | ESP32-PICO-V3-02, rev 3.1, 8 MB embedded flash, PSRAM |
| MAC | `b8:7b:4d:76:cd:04` |
| Firmware | WLED 16.0.1 "Niji", build 2605010, release `Dig-Quad-v4`, ESP-IDF 4.4.8 |
| LED setup at backup | one output, 30 RGB LEDs, 5 A limit |

## What is in it

| Partition | Offset | Size | State at backup |
| --- | --- | --- | --- |
| nvs | `0x9000` | 20 KB | Factory Wi-Fi access point defaults only (`QuinLED-AP` / `wled1234`) and RF calibration |
| otadata | `0xe000` | 8 KB | |
| app0 | `0x10000` | 2 MB | WLED 16.0.1 |
| app1 | `0x210000` | 2 MB | Second over-the-air update slot |
| spiffs | `0x410000` | ~3.9 MB | Empty: no `cfg.json` or presets saved yet |
| coredump | `0x7f0000` | 64 KB | Empty |

The image was taken **before** home Wi-Fi was set, so it holds no network credentials.

## Restore

```sh
shasum -a 256 dig-quad-v4_full.bin   # check it matches the hash above
esptool --port /dev/cu.usbserial-XXXX write-flash 0 dig-quad-v4_full.bin
```

The board's CH340 adapter dropped data at 921600 and 460800 baud while reading. If a write fails, retry at `-b 115200`.

Restoring brings back factory settings, so Wi-Fi has to be set again afterwards, either by joining `QuinLED-AP` and opening http://4.3.2.1 or by using Improv over serial.
