# SOP Studio — AI Training Generator

Een Next.js-webapp die PDF- en DOCX-SOP's analyseert, een Nederlandstalig trainingsscript opstelt en via HeyGen een AI-presentatorvideo laat renderen.

## Functionaliteit

- PDF- en DOCX-upload (max. 15 MB)
- SOP-tekstextractie op de server
- AI-script in scènes, met kritieke waarschuwingen en openstaande bronvragen
- Script handmatig aanpassen vóór videoproductie
- HeyGen v3 avatarvideo (16:9, 1080p, captions)
- Statuscontrole en link naar de gerenderde video
- Optionele HTTP Basic Auth voor een afgeschermde Vercel-deployment

## Benodigd

- Node.js 20+
- OpenAI API-key en voldoende API-tegoed
- HeyGen API-key met toegang tot v3 video-endpoints
- Een HeyGen avatar-ID en voice-ID die samen bruikbaar zijn (controleer taal/accent en rechten)

## Lokaal starten

```bash
npm install
cp .env.example .env.local
# Vul de variabelen in .env.local in
npm run dev
```

Open http://localhost:3000.

## Omgevingsvariabelen

| Variabele | Nodig | Beschrijving |
|---|---|---|
| `OPENAI_API_KEY` | Ja | Server-side sleutel voor SOP-analyse |
| `OPENAI_MODEL` | Nee | Modelnaam; standaard `gpt-5.5` |
| `HEYGEN_API_KEY` | Ja voor video | Server-side HeyGen API-key |
| `HEYGEN_AVATAR_ID` | Optioneel | Standaard Digital Twin avatar-ID |
| `HEYGEN_VOICE_ID` | Optioneel | Standaard Nederlandstalige voice-ID |
| `APP_ACCESS_PASSWORD` | Sterk aanbevolen bij publieke deployment | Activeert HTTP Basic Auth |

Zet deze waarden in Vercel onder **Project → Settings → Environment Variables**. Zet nooit echte API-sleutels in GitHub, client-side code of `.env.example`.

## GitHub + Vercel

1. Maak een lege GitHub-repository, bijvoorbeeld `sop-studio`.
2. Pak de projectbestanden uit en upload ze naar de repository-root.
3. Importeer de repository in Vercel.
4. Voeg de environment variables hierboven toe in Vercel.
5. Deploy. Na het toevoegen of wijzigen van variabelen moet je opnieuw deployen.

## HeyGen instellen

Deze implementatie gebruikt de HeyGen v3 avatar-video API:
- Avatar Digital Twin look ID: `GET /v3/avatars/looks?avatar_type=digital_twin`
- Voice library: `GET /v3/models/audio/voices`
- Video maken: `POST /v3/videos`
- Status ophalen: `GET /v3/videos/{video_id}`

Vul een avatar- en voice-ID in die in jouw HeyGen-account beschikbaar zijn. De app kiest expliciet `heygen-avatar-6`; controleer of jouw avatar deze engine ondersteunt. Als dat niet zo is, pas `engine` in `app/api/video/route.ts` aan naar een engine die jouw avatar ondersteunt.

## Belangrijke beperkingen van deze MVP

- Er is nog geen database of gebruikersbeheer. De lijst met producties wordt niet permanent bewaard; bewaar de HeyGen video-ID/link apart.
- Gescande PDF's zonder tekstlaag worden niet via OCR verwerkt.
- Uploads worden in-memory verwerkt en niet als documentarchief opgeslagen.
- De HeyGen-rendering verbruikt mogelijk credits volgens je HeyGen-abonnement.
- HeyGen video-URL's zijn presigned en kunnen tijdelijk zijn. Download belangrijke video's tijdig.
- De app controleert niet zelfstandig of een SOP juridisch of technisch correct is. Een bevoegde QHSE-verantwoordelijke moet script, beelden, PBM, werkvolgorde en noodmaatregelen valideren vóór gebruik.
- De optionele Basic Auth is een eenvoudige extra afscherming, geen volwaardig bedrijfsidentiteitsbeheer. Voor breed intern gebruik is SSO/rollenbeheer en een privacy/security-review nodig.

## Veiligheids- en privacyadvies

Gebruik voor een eerste test uitsluitend niet-vertrouwelijke SOP's. Controleer met IT/privacy of verwerking via OpenAI en HeyGen is toegestaan voor bedrijfsdocumenten. Beperk toegang tot de Vercel-deployment, stel `APP_ACCESS_PASSWORD` in en deel geen API-sleutels. De AI mag nooit ontbrekende technische stappen of veiligheidsmaatregelen verzinnen.

## Technische bronnen

- OpenAI Responses API: https://developers.openai.com/api/docs
- HeyGen avatarvideo v3: https://www.heygen.com/docs/generate-avatar-video
