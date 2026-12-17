# BettyCoffee Lead Manager

Eine kleine Webanwendung zur Erfassung, Verwaltung und Darstellung von Leads aus Meta Lead Ads (Facebook und Instagram).

Das Projekt wurde im Rahmen einer technischen Bewerbungsaufgabe für ein fiktives Kaffeeunternehmen entwickelt. Dabei werden zwei Kampagnen unterschieden: **Barista Workshop** und **Coffee Tasting Experience**.

## Verwendete Technologien

- **Frontend:** React, JavaScript, CSS
- **Backend:** Node.js, Express
- **Schnittstellen:** Meta Graph API und Webhooks
- **Datenspeicherung:** Lokale JSON-Datei
- **Entwicklungsumgebung:** ngrok zur Bereitstellung eines öffentlich erreichbaren Webhook-Endpunkts

Das Dashboard ermöglicht die Anzeige, Suche und Filterung von Leads sowie die Auswertung nach Kampagnen und Plattformen.

## Meta-Berechtigungen und Konfiguration

Für die Integration wurde eine Meta-Entwickler-App im Entwicklungsmodus mit einer Facebook-Testseite und einem Lead-Formular eingerichtet.

Folgende Berechtigungen wurden benötigt:

- `leads_retrieval`: Zum Abrufen der vollständigen Lead-Daten über die Graph API.
- `pages_manage_metadata`: Zur Verwaltung der Webhook-Abonnements einer Facebook-Seite.

Zusätzlich wurde ein Page Access Token für die API-Abfragen verwendet.

Im Meta Developer Dashboard wurde ein Webhook für das Objekt `Page` und das Feld `leadgen` eingerichtet. Die öffentliche Callback-URL wurde mithilfe von ngrok bereitgestellt.

Der Webhook verwendet einen Verifizierungstoken für die Registrierung und eine HMAC-SHA256-Signaturprüfung zur Validierung eingehender Benachrichtigungen.

## Meta-Integration und Testumgebung

Das Backend implementiert einen `leadgen`-Webhook einschließlich der Verifizierung eingehender Anfragen und einer HMAC-SHA256-Signaturprüfung. Die Lead-Daten werden über die Meta Graph API abgerufen und anschließend lokal gespeichert.

Beim Testen des vollständigen automatisierten Ablaufs traten jedoch Einschränkungen in der Meta-Entwicklungsumgebung auf:

- Das offizielle **Lead Ads Testing Tool** lieferte wiederholt eine Fehlermeldung.
- Die Erstellung von Test-Leads über die Graph API funktionierte, löste jedoch keine Webhook-Benachrichtigungen aus.
- Das **Webhook Subscription Testing** übermittelte erfolgreich Webhook-Anfragen, verwendete dabei allerdings Dummy-Lead-IDs, die nicht über die Graph API abgerufen werden konnten.

Um die Verarbeitung dennoch demonstrieren zu können, habe ich einen ausschließlich für die Entwicklungsumgebung vorgesehenen Workaround implementiert:

1. Ein Test-Lead wird über die Graph API erstellt.
2. Über das Webhook Subscription Testing wird eine Webhook-Anfrage ausgelöst.
3. Die Dummy-Lead-ID wird durch die ID des zuvor erstellten Test-Leads ersetzt.
4. Die zugehörigen Lead-Informationen werden über die Graph API abgerufen, verarbeitet und in der JSON-Datei gespeichert.

Damit lässt sich die Verarbeitungskette aus Webhook-Empfang, API-Abfrage und Datenspeicherung demonstrieren. **Die automatische Webhook-Zustellung bei der Erstellung eines neuen Leads konnte dadurch jedoch nicht vollständig verifiziert werden.**

Der Workaround ist ausschließlich für Testzwecke vorgesehen und für den Produktivbetrieb deaktiviert.

## Datenspeicherung und Mockdaten

Für die Speicherung der Leads habe ich mich für eine lokale JSON-Datei entschieden. Da es sich um einen kleinen Prototyp mit einer überschaubaren Datenmenge handelt, war die Einrichtung einer Datenbank nicht erforderlich.

Die Anwendung enthält fiktive Beispieldaten, um die Funktionen des Dashboards und die statistischen Auswertungen zu demonstrieren. Neu verarbeitete Leads werden ebenfalls in derselben JSON-Datei gespeichert. Eine Duplikatprüfung verhindert die mehrfache Speicherung identischer Leads.

Die Mockdaten enthalten sowohl Facebook als auch Instagram als Lead-Quellen. Diese Zuordnung dient ausschließlich der Demonstration, da die verwendeten Graph-API-Test-Leads keine zuverlässigen Informationen zur jeweiligen Plattform lieferten.

## Lokale Einrichtung

**Voraussetzungen:** Node.js, npm sowie für die Meta-Integration ein Meta-Entwicklerkonto und ngrok.

1. Repository klonen und die Abhängigkeiten für Frontend und Backend mit `npm install` installieren.
2. Im Backend eine `.env`-Datei anhand der `.env.example` erstellen und die erforderlichen Meta-Zugangsdaten eintragen.
3. Frontend und Backend über die jeweiligen npm-Startbefehle ausführen. Die Anwendung ist anschließend über die lokale Frontend-Adresse erreichbar.
4. Für Webhook-Tests den Backend-Port über ngrok freigeben und die öffentliche HTTPS-Adresse im Meta Developer Dashboard hinterlegen.