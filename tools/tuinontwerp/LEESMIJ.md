# Tuinontwerp – broncode

Ontwerptool voor particuliere tuinen en openbare ruimte: van schets of tekening naar een 2D-plattegrond met vlakken en objecten, met een 3D-maquette die meegroeit en per seizoen verandert. Alleen voor eigen gebruik van J.L. Post Groenadvies.

## Openen
Dubbelklik **Tuinontwerp starten.cmd** (in deze map). Dat start de lokale server (als die nog niet draait) geminimaliseerd op de taakbalk en opent Edge op http://localhost:8766/tuinontwerp.html. Stoppen: sluit het venster "Tuinontwerp-server" op de taakbalk. Een project direct openen: `http://localhost:8766/tuinontwerp.html?project=/output/<project>/<project>.tuin.json`.
De server is nodig: de fototexturen in `texturen/` laden niet als je het html-bestand los opent. Internet is nodig voor Three.js, de boomgenerator en de PDF-lezer (jsDelivr). Gaat er iets mis, dan staat er een rode foutbalk bovenin.

## Werkwijze
1. **Tekening laden**: een **DXF (CAD)** wordt automatisch omgezet: per laag een voorstel (op de laagnaam, bijv. BEPLANTING → border, HEESTER-FORMEEL → haag 0,8 m, PLANTENBAK → verhoogde plantenbak, BOOM-cirkels → bomen, PAD/TRAP → terras/tegels, SCHELPEN → siergrind, BANK → zitelement, HOUT → vlonder, DAK → dakvlak, TEKST/MAAT → negeren); aanpassen en Importeren. Vlakken en bomen binnen een verhoogde plantenbak komen in 3D op de hoogte van de bak. Eenheden volgens $INSUNITS. **Ondergrond**: foto/scan van een papieren schets (recht van boven) of een PDF. Bij een PDF vraagt de tool de schaal (1:…) en staat hij direct op maat; bij een foto stel je de schaal in met twee punten met bekende afstand.
2. **Vlakken tekenen** met de legendatypen (gras, halfverharding, siergrind, zwembad (met stenen rand), tegels, sierbeplanting, bloemenmengsel, …). Hoekpunten slepen, punten toevoegen/verwijderen, "vloeiende rand" voor ronde vormen.
3. **Legenda aanpassen**: klik op een legendapost (dubbelklik = direct tekenen). Rechts verschijnt een kaart met naam, kleur, 3D-weergave (standaard, plat, struiken, haag) en hoogte, die gelden voor alle vlakken van dat type. Daarnaast een opdrachtveld met vaste zinnen (geen AI): "maak dit 1 meter hoog", "als haag van 1,5 m", "als struiken", "maak dit plat", "kleur donkergroen", "noem dit …", "terug naar standaard". Voor verharding (tegels, terras, klinkers, grind, siergrind, zand, vlonder, rand) ook: tegelmaat ("tegels 60x60", "40 bij 80"), kleur in plattegrond én 3D ("antraciet", "lichtgrijs", "donkergrijs", "zandkleur", "terracotta", of #hex) en legverband ("halfsteens", "recht verband"); de legendanaam volgt de tegelmaat. Opgeslagen in het project onder `legenda`.
4. **Objecten plaatsen**: bomen (met soort), heesters, zitbank, picknickbank, nestschommel, glijbaan, wipwap, duikelrek, zandbak (maat instelbaar), lantaarnpaal, afvalbak, fietsnietjes, poller, plantenbak met beplanting (maat en soort instelbaar), persoon voor de schaal. Particuliere tuin: tuinset, loungebank, ligbed, parasol, pergola en tuinhuis (maat instelbaar), barbecue, vuurschaal, jacuzzi, ingegraven trampoline, regenton, compostbak, tuinlamp. Het palet toont per soort project de passende objecten ("alle typen tonen" voor alles). **Eigen 3D-model (.glb/.gltf)**: inladen, klikken om te plaatsen, schaal instelbaar; het model wordt in het projectbestand opgeslagen. Gebruik alleen modellen met een licentie die commercieel gebruik toestaat (bijv. CC0 van Poly Haven, of modellen van de leverancier). Eigen generieke modellen met gangbare maten (aanname, gemarkeerd).
5. **3D**: drie standen. *Realistisch* (standaard): fototexturen, lucht met zonnestand, bomen en struiken uit de boomgenerator EZ-Tree, losse grassprieten, bloemenmengsel met bloemen, gevels met ramen, hagen met blad, water met spiegeling van de lucht, zachte schaduw in hoeken (ambient occlusion, GTAO), gladde randen (MSAA), natuurlijke variatie in gras/grind/grond, jonge bomen met een eigen jonge vorm. Beeld opslaan gebeurt op maximaal 3840 × 2160 px. Schuif **Doorzichtigheid gebouwen** in het projectpaneel (opgeslagen in het project, ook in de klantversie). *Schets*: presentatiestijl à la Vectorworks/Renderworks: lichte massa's in pastel van de plattegrondkleur, inktlijnen langs vlakken en objecten, uitgewassen groen (waterverf), papierachtige achtergrond, warm zacht licht (stijl bijgewerkt 29-11-2026). Camera: vogelvlucht (zoekt zelf vrij zicht langs gebouwen), bovenaanzicht, ooghoogte, **Rondlopen** (op 1,6 m: W/S of ↑/↓ lopen, A/D opzij, slepen of ←/→ rondkijken, dubbelklik = daarheen lopen, Shift = sneller, Esc = stoppen; pijlknoppen in beeld; niet door gebouwen, hagen, schuttingen, plantenbakken, zitelementen, water en boomstammen, wel door borders; tegen een obstakel glij je er langs; tijdens lopen en draaien lichter beeld zonder zachte hoekschaduw; ook in de klantversie). Beeld opslaan als PNG; model als .glb (voor Blender).
6. **Tijdbalk**: maand (bloei, herfstkleur, kaal), jaren na aanleg (groei) en tijdstip (zonnestand en schaduw, Utrecht/Maarssen-breedte).
7. **Klantversie (html)** (knop bovenin): één los html-bestand (ca. 2 MB) met het project en verkleinde texturen erin. De klant opent het met een dubbelklik (internet nodig voor Three.js en de boomgenerator), kan draaien, zoomen, plattegrond/3D wisselen, met maand, jaren en tijdstip schuiven en een beeld opslaan, maar niets wijzigen. De ondergrond (schets/tekening) gaat niet mee. Opslaan in `output/<project>/`. Let op: het is een bekijkversie, geen beveiliging; wie de code opent kan de projectgegevens lezen.
8. **Bijlagen** (tabblad): productbladen (PDF), foto's, Word/Excel en 3D-modellen inladen, met notitie (leverancier, artikelnummer, kleur, maat). Openen met één klik. Koppelen aan een object, vlak of legendapost ("Productblad / bijlage"). Een foto kan als **productfoto in 3D**: staand vlak op de opgegeven maat, witte achtergrond doorzichtig, draait mee met de camera. Bijlagen zitten in het projectbestand; in de klantversie gaan alleen foto's/modellen mee die in 3D te zien zijn. Productbladen voor Claude: `bronnen/<project>/productbladen/` (Claude kan het product dan op maat nabouwen).
9. **Hoeveelheden**: m² per vlaktype, aantallen objecten en indicatieve plantaantallen (oppervlak x planten per m²).

10. **Omgeving** (projectpaneel, PDOK, gratis, geen sleutel): adres zoeken (Locatieserver), luchtfoto of BGT als ondergrond op schaal in 2D en 3D (WMTS EPSG:28992), gebouwen met echte hoogte uit de 3D BAG (api.3dbag.nl, CC BY 4.0; bronvermelding staat automatisch in beeld en op PNG's). Punt (0,0) van het ontwerp ligt op het adres (`project.geo.rd`); schuiven en draaien kan in het paneel of met tekst. Gebouwen zijn blokken op de BAG-omtrek (hoogte = 70%-dakhoogte boven maaiveld), zonder dakvorm en zonder hoogteverschil in het terrein; ze staan in `project.bebouwing` met `bron: '3dbag'`. Gebouwen waarvan het midden in een ontwerpvlak of eigen gebouw ligt, worden overgeslagen. Het kaartbeeld wordt niet opgeslagen: het komt live van PDOK, ook in de klantversie (uit te zetten met het vinkje), dus project en klantversie blijven klein; 200 gebouwen kosten ca. 40 kB. Knoppen **Google Maps** en **Street View** openen een nieuw tabblad via de openbare Maps URLs, zonder sleutel. Geen ingesloten Google-beeld: dat vraagt een sleutel en botst met de voorwaarden.
11. **Opdrachtbalk** (onder de 3D-weergave; toets / = erheen): tekstopdrachten op het hele ontwerp. Eerst vaste zinnen (gratis, typ "help"), die niet herkend worden gaan naar Claude als er een sleutel is. Beide gebruiken dezelfde acties (`ACTIES` in tuinontwerp.html); elke opdracht komt met samenvatting in het logboek en is in één stap ongedaan te maken (ook Ctrl+Y = opnieuw). Camera en weergave zijn geen ontwerpwijziging en dus geen ongedaan-stap. Niet in de klantversie.

## Claude in de opdrachtbalk (optioneel, betaald)
`start-server.js` + `tekst-ai.mjs`: de server roept de Claude-API aan met @anthropic-ai/sdk; de browser voert de tool-aanroepen uit. De sleutel staat alleen in de omgevingsvariabele `ANTHROPIC_API_KEY` van het serverproces en gaat nooit naar de browser of de klantversie. Zonder sleutel: alleen vaste zinnen. `/api/tekst` accepteert alleen verzoeken van de eigen pagina (Origin en Host op localhost). Model: `claude-opus-5-5`, of `TUINONTWERP_MODEL`. Bij een weigering door een veiligheidsfilter is de API-terugval `fallbacks: "default"` aan (bèta). Prijzen (opgezocht 2026-10-31): Opus 5.5 $4 / $20 per miljoen tokens in/uit, Sonnet 5.5 $2 / $10, Haiku 5.5 $0,10 / $0,50. Het logboek toont per opdracht de geschatte kosten. Aanzetten: zie de handleiding in OneDrive › 01 Projecten › tuinontwerp. Getest met een nep-API, nog niet met een echte sleutel.

## Plantbeelden (vorm in 3D)
`plantbeeld.mjs` leidt per soort vorm, blad en dichtheid af uit de plantenlijst (veld `beeld` in plantenlijst.json, met bron: lijst, naam of aanname). In de tool: bomen en heesters uit EZ-Tree met een silhouet (zuil, kegel, vaas, treur, gelaagd, bol, enz.), vaste planten, grassen en varens uit eigen lichte modellen (pol, rozet, zwaard, aar, opgaand, kruipend, grassen, varens) met losse bloemen of pluimen. `node maak-plantbeelden.mjs` maakt de lijst "Plantbeelden 3D.xlsx" in OneDrive › 01 Projecten › tuinontwerp. Per project aan te passen met tekst, actie `soort_wijzigen` met `vorm`. Het beeld is generiek per vorm, geen botanisch exacte weergave.

## Plantenlijst (soortgegevens)
Bron: `OneDrive › J.L. Post Groenadvies › 09 bibliotheek › Plantenlijst_kenmerken.xlsx` (enige bron; daar wijzigen). Na een wijziging: `node bouw-plantenlijst.mjs` en daarna `node maak-plantbeelden.mjs` in deze map; dat maakt `plantenlijst.json` (639 soorten: bomen, heesters, vaste planten, siergrassen en varens). Per soort: maten aanplant/eind, groeitijd (uit groeisnelheid), blad-, bloem- en herfstkleur, bloeiperiode, wintergroen, plantdichtheid en alle overige kenmerken (te zien in de tool onder "Kenmerken uit je plantenlijst"). Afgeleid en als aanname gemarkeerd: breedte bij aanplant en groeitijd. De lijst meldt zelf dat waarden indicatief zijn en niet per regel geverifieerd. In de tool: soort kiezen via zoekveld (boom, heester, plantenbak), mix per vlak met "Soort toevoegen", plantdichtheid standaard het gemiddelde van de mix. De klantversie krijgt alleen de gebruikte soorten mee.

## Tekening op schaal automatisch inlezen (Claude doet dit)
`lees-tekening.mjs` leest een vector-PDF op schaal en herkent vlakken aan de legendakleuren van Joris (bestaand groen, grasveld, moestuin, halfverharding, bloemenmengsel; sierbeplanting aan het groene verloop; dikke zwarte lijnen als rand; grijs als bebouwing). Eenmalig `npm install` in deze map.

```
node lees-tekening.mjs "<tekening.pdf>" "../../output/<project>/<project>.tuin.json" --naam "<Project>" --schaal 100 --aanvulling "../../bronnen/<project>/aanvulling.json"
```
De aanvulling (in `bronnen/`, niet in GitHub) bevat in PDF-punten: extra vlakken (bijv. tegels met arcering), objecten (bomen, bank, schommel), te verwijderen vlakken en hernoemingen. Voorbeeld: `bronnen/<eerste testproject>/aanvulling.json` (lokaal). Controleer de schaal altijd aan een bekende maat, bijvoorbeeld een tegelstrook van 0,30 m.

## Uitgangspunten
- Watermerk: opgeslagen afbeeldingen (PNG) krijgen het logo klein rechtsonder op een wit kaartje; de klantversie (html) toont het logo rechtsonder in 3D en plattegrond. Bron: `logo-klein.png` (bijgesneden uit huisstijl/logo.png); in de klantversie zit het logo in het bestand zelf.
- Bronnen realistische weergave: texturen van ambientCG (CC0, vrij te gebruiken, ook commercieel; bronnen: Grass005, Gravel023, Ground054, Ground048, WoodChips001, Concrete046, PavingStones128, Bricks101, Planks037A, Bark012), boomgenerator EZ-Tree (MIT, Daniel Greenheck), lucht: Three.js Sky. Bomen en struiken zijn een generiek beeld per soort, geen botanisch exacte weergave.
- Tweede testserver naast de gewone: `TUINONTWERP_POORT=8767 node start-server.js`. Claude-koppeling testen zonder kosten: `ANTHROPIC_BASE_URL` naar een eigen nep-server.
- Testen (Claude): `?log=1` stuurt browsermeldingen naar de server; testbeelden via Edge headless met `--screenshot` (met `--use-angle=swiftshader --enable-unsafe-swiftshader --virtual-time-budget=30000`). Adresopties: `project`, `dxf`+`dxfauto`, `weergave`, `kwaliteit`, `camera` (vogel/boven/oog of x,y,hoogte,doelx,doely,doelhoogte), `maand`, `jaren`, `uur`, `tab`, `kies`, `zoek`, `legenda`, `lopen`, `testloop`, `toonpng`.
- Offline klantversie zonder browser: `node maak-klantversie.cjs <project.tuin.json> <uitvoer.html>`.
- Omgeving (29-11-2026): gebouwen uit de 3D BAG met echte dakvorm (LoD 2.2), gevels als aanname op bouwjaar (voor 1940 rood, 1940-1970 geel, 1970-1995 bruin, daarna licht; geen foto). Knop "Bestaande bomen ophalen": hoogte en kroon uit de AHN-hoogtekaart (PDOK), soort en plantjaar uit de bomenkaart van de gemeente (nu alleen Utrecht, via de lokale server `/api/bomen`). Bestaande bomen staan in `project.omgevingBomen`, groeien niet mee en tellen niet mee in de hoeveelheden.
- Straat (01-12-2026): knop "Straat ophalen (BGT)" haalt rijbaan, fietspad, stoepen (12 cm hoog met band), parkeervakken, groen, erven en water uit de BGT (PDOK), plus lantaarn- en afsluitpalen. Opgeslagen in `project.omgevingGrond` en `project.omgevingPalen`. Binnen het ontwerpgebied liggen BGT-vlakken plat onder het ontwerp. Gevels met echte vorm: ramen per bouwlaag, uitgelijnd op traveeën van 3 m, glas spiegelt de lucht, kleurvariatie per gebouw.
- Let op bij samenwerken: Claude en Codex niet tegelijk aan `tuinontwerp.html` laten werken (01-12-2026 gebeurde dat; niets verloren, wel risico).
- Blender (proef 29-11-2026): scripts in `blender/` (export uit de tool + Cycles-render, ook 360°-panorama). Blender 5.3 staat op de pc; geen geschikte videokaart, dus rendert op de processor (ca. 1,5-5 min per beeld).
- Drie weergaven: Schets, Realistisch en Ultra. De losstaande klantversie kan met de buildopdracht hieronder offline worden gemaakt.
- Soortgegevens zonder bron staan als **aanname** gemarkeerd en zijn per project aan te passen (tabblad Soorten). Geen waarden verzinnen: cultivar, maten en bloei laten bevestigen.
- Coördinaten in meters, noord boven, (0,0) in het midden van het ontwerp, of op het adres als er een locatie is gezet (`project.geo`: RD-punt en draai).
- Alles gratis: Three.js, pdf.js, Node-pakketten (zie `package.json`).

## Offline klantversie bouwen en testen

De knop in de editor maakt een klantversie die Three.js en EZ-Tree via internet laadt. Gebruik de opdracht hieronder voor één HTML-bestand met de rendercode, fototexturen, plantmodellen en projectdata erin. Bij een netwerkkaart of een model met Draco-compressie kan een extra netwerkbron nodig zijn. Voor de pilot is de 3D-weergave in Edge getest met het netwerk uitgeschakeld.

Voer vanuit `tools/tuinontwerp` uit. Installeer bij een nieuwe checkout eenmalig de vastgelegde pakketten met `npm.cmd ci`.

```powershell
node maak-klantversie.cjs "<project.tuin.json>" "<uitvoer.html>"
node test-klantversie.cjs "<uitvoer.html>" "<map voor screenshots>"
```

Open de HTML met een dubbelklik. Gebruik de 3D-knoppen voor camerastandpunten en beeldstijl, de muis voor vrij draaien en zoomen, en de schuiven voor maand, leeftijd en zonnetijd. **Ultra** voegt lokale gevelreflecties en sterkere contactschaduw toe. **Beeld opslaan (PNG)** rendert op 3840 × 2160 bij een ondersteunde GPU-textuurmaat, met een 16:9-uitsnede en het huidige standpunt. Bewerk het ontwerp door de `.tuin.json` in de editor te laden en bouw daarna een nieuwe klantversie.

### Renderkeuzes

De bestaande WebGL-renderer verwerkt PBR-materialen, een procedurele hemel met gefilterd omgevingslicht, schaduwkaarten en GTAO-contactschaduw. Glas en metselwerk krijgen verschillende ruwheid via een masker, zodat glas nadrukkelijker op de hemel reageert. In Ultra krijgen gevelmaterialen een lokale cubemap met het ontwerp, de omgeving en de hemel. Het opnamepunt ligt centraal in het ontwerp. De reflectie is daardoor een benadering per gevel, zonder parallaxcorrectie. De omgeving en gevels hebben extra materiaaldetail. Schaduwkaarten worden op aanvraag bijgewerkt. Bij camerabeweging wordt GTAO tijdelijk uitgeschakeld. Gras en heesters zijn instanties. De drie weergavemodi gebruiken de oorspronkelijke plantmodellen.

WebGPU is onderzocht aan de hand van de officiële documentatie. Migratie vereist aanpassing van de bestaande materialen en nabewerking. De onderzochte actuele WebGPU-pathtracer vraagt Three.js r187, terwijl deze build r170 gebruikt. Ultra draait op de bestaande rasterrenderer. De procedurele hemel levert het omgevingslicht. GPU-pathtracing, beeldgebaseerde HDRI, parallaxcorrectie voor glas en automatisch afstandsafhankelijk LOD zijn vervolgmogelijkheden. [Three.js WebGPURenderer](https://github.com/mrdoob/three.js/blob/dev/manual/pages/webgpurenderer.html) · [Pathtracer-releases](https://github.com/gkjohnson/three-gpu-pathtracer/releases)

De browsertest gebruikt Edge met SwiftShader. De test controleert echte getekende frames, camera, maand, groei, zonnetijd, weergavemodi en de UHD-afmetingen van de PNG. SwiftShader meet softwarematige rendering. De snelheid op de Intel-GPU van de Yoga 9i moet afzonderlijk worden gemeten.

### Spiraea-modellen en botanische bron

De drie modellen in `spiraea.mjs` zijn beschikbaar via hun bestaande soort-ID’s uit `plantenlijst.json`. Koppel in de editor één of meer soorten aan een plantvak of heester. De Excel-werkmap `Plantenlijst_kenmerken.xlsx`, tabblad **Heesters**, is leidend voor de maten en de fenologie in het project. De gegenereerde lijst bevat indicatieve groeiduur, aanplantbreedte, seizoenskleuren en kalendergrenzen. Bij een gewijzigde Excel-werkmap maakt `node bouw-plantenlijst.mjs` de JSON opnieuw.

| Soort | Volwassen hoogte × breedte volgens Excel | Bloei in de simulatielijst | Kenmerk in het model |
|---|---:|---|---|
| Spiraea × arguta | 1,50 × 1,50 m | april | Open gestel met overhangende takken en witte bloemtrossen langs de tak |
| Spiraea japonica ‘Anthony Waterer’ | 0,80 × 1,00 m | juli–augustus | Meer opgaande scheuten, smal blad en donkerroze schermen op de uiteinden |
| Spiraea japonica ‘Little Princess’ | 0,60 × 0,80 m | juni–augustus | Lage, dicht vertakte pol, kleinere bladeren en lichtere bloemschermen |

De RHS beschrijft de overhangende voorjaarsbloei van ‘Arguta’, de opgaande groei met smal blad en rozerode schermen van ‘Anthony Waterer’ en het compacte, kleinbladige karakter van ‘Little Princess’. De RHS geeft 1–1,5 m voor ‘Anthony Waterer’. Voor de simulatie is de 0,80 m uit de Excel-werkmap gebruikt. Takaantallen, blad- en bloemgeometrie, kleurtinten en dichtheid zijn illustratieve modelparameters. Groei schaalt het model tussen de bronmaten. Jonge planten hebben geen apart vertakkingsmodel. [RHS ‘Arguta’](https://www.rhs.org.uk/plants/types/hedges/choosing) · [RHS ‘Anthony Waterer’](https://www.rhs.org.uk/plants/96104/spiraea-japonica-anthony-waterer-%28v%29/details) · [RHS Spiraea-proef](https://www.rhs.org.uk/plants/pdfs/plant-trials-and-awards/plant-bulletins/spiraea-with-coloured-leaves.pdf)

### Licentieoverzicht

| Onderdeel | Herkomst en licentie |
|---|---|
| Three.js r170 en gebruikte addons | MIT. De licentietekst staat in het offline HTML-bestand. [Three.js-licentie](https://github.com/mrdoob/three.js/blob/r170/LICENSE) |
| EZ-Tree 1.1.0 | MIT. De licentietekst staat in het offline HTML-bestand. [EZ-Tree-licentie](https://github.com/dgreenheck/ez-tree/blob/main/LICENSE) |
| Fototexturen | ambientCG, CC0. Bron-ID’s staan hierboven onder Uitgangspunten. [ambientCG-licentie](https://docs.ambientcg.com/license/) |
| Spiraea’s, grasgeometrie en raamruwheid | Procedureel gemaakt voor JL Post Groenadvies. |
| Project, logo en Excel-gegevens | Aangeleverd door JL Post Groenadvies. |
| esbuild | MIT, onderdeel van de buildomgeving. [esbuild-licentie](https://github.com/evanw/esbuild/blob/main/LICENSE.md) |

## Nog te doen (volgende stappen)
- Wandelroute vastleggen en als video opnemen.
- Groenmast-producten als object (productblad/foto nodig).
- Hoogteverschillen uit AHN; dakvormen uit de 3D BAG (LoD 2.2).
- Plattegrond op schaal als PDF, plantlijst naar Excel, koppeling met kostenraming.
- DXF in echte RD-coördinaten automatisch op de kaart zetten.
