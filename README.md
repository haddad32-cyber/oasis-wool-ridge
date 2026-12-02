# Wool Ridge · Oasis Agritech

Two cut patterns turn coarse sheep wool into a surface cover for a drip-irrigated potato ridge. The partner decides whether a measured gain in saleable potatoes per cubic metre pays for material and fieldwork. The software, fabrication drawings and bench protocol are ready for a first partner trial. Physical performance awaits measurement.

[Open the public Wool Ridge page](https://oasisagritech.org/products/wool-ridge/)

## Quick start

Open [the product page and field notebook](website/products/wool-ridge/index.html) in a modern browser. It works from disk. To serve the same page from the repository root with Python 3:

```powershell
python -m http.server 8463 --bind 127.0.0.1 --directory website
```

Open [the product route](http://127.0.0.1:8463/products/wool-ridge/). If the preview provided with this handoff is already running, use it directly. The main experiment always uses synthetic block 2. The notebook initially loads the full synthetic example, then retains the last saved notebook for this origin. Download a CSV backup before replacing it or clearing browser storage.

Reproduce the files and run the checks with Node 22+ (tested on Node 26):

```powershell
node build-demo.cjs
node --test "tests/*.cjs"
```

The generator rewrites the two generated trial CSVs and two default SVG patterns. Expected console output includes `12 plots; three blocks` and `35 saleable kg / 2 m³ = 17.5 kg/m³`. All executable site code is bundled. No account, npm installation or PivotEye device is needed.

## Try one complete comparison

1. Try the slit strip in the worked experiment. In synthetic block 2, its 27 kg A + 8 kg B + 19 kg reject = 54 kg gross. For 20 m², 100 mm applied = 2,000 L = 2 m³. Marketable productivity = 35 / 2 = 17.5 kg/m³. Straw returns 38 / 2 = 19 kg/m³, despite its smaller 42 kg gross harvest.
2. At illustrative prices of 0.55 CU/kg A and 0.25 CU/kg B, slit revenue is 16.85 CU. Subtract 40 crew minutes at 6 CU/hour and 20 row metres at 0.10 CU/m. Partial margin is 10.85 CU per plot, or 0.5425 CU/m². Straw earns 0.86 CU/m². All rates are hypothetical scenario inputs dated 2026-12-01. Replace them with local quotations and actual time.
3. Open the plot map and paired results. Across three blocks the slit strip averages −1.5 marketable kg/m³ against straw. Switch to a blank field trial, set the current mulch, metering, dimensions, seed and blocks, then print the map. Copy field labels to plot stakes. Use unrelated sack codes and retain the key until grading is complete.
4. Record seasonal water, three grade masses, measured row metres and crew minutes. In plot-meter mode, clearing the verification box or entering zero applied water suppresses the ratio. Save observations with the dated source of meter verification. Export and re-import the notebook to move machines. Import validates the layout and preserves provenance before replacement.

[Versioned notebook input](website/products/wool-ridge/examples/synthetic-v1.csv) · [Expected per-plot output](website/products/wool-ridge/examples/expected-v1.csv) · [Field calculations](website/products/wool-ridge/trial.js)

## Reading the trial

The default randomization is a complete block design, with one randomized position for each treatment within each block. Enter **net** field dimensions after excluding guard rows and end buffers. Mark the origin and direction in the field. The current designer assumes equal rectangular harvested cells with blocks running along field length. For a missing or partly lost cell, leave its outcome unknown and record the reason. A dead crop harvested and verified at zero is a different observation.

Applied m³ = measured litres / 1,000, or verified depth in mm × irrigated plot area in m² / 1,000. Use a depth representative of the full declared area, including a measured wetted-area correction if needed. Keep rainfall separate. The ratio measures applied irrigation productivity. It cannot by itself establish a water saving, consumptive water use, or a strip’s causal mechanism.

* **Separate plot meters.** Compare the same cover and grower practice within each block. The independently assigned cover plot is the experimental unit for the strip effect. Use independent valves when testing irrigation schedules.
* **Shared valve.** Each block has one metered valve feeding all its plots. Enter its seasonal total once. The lab reports the full valve’s combined saleable kg/m³. Individual descriptive ratios require a separately verified delivery survey with shares totalling 100%. Unknown shares suppress plot ratios. Several plots fed by one valve cannot replicate a water treatment. For another valve layout, redesign the blocks or meter independently before using this planner.
* **No verified volume.** Area yields, grade masses and material/labour accounting remain available. A nonzero irrigation cost with unknown volume also suppresses margin.
* **Variability.** The notebook reports complete-pair counts and the sample SD of block-wise differences. The mean decision needs complete pairs in at least two blocks for both metrics. Equal-block contrasts assume comparable harvested footprints. These thresholds are screening decisions. Inspect the per-block data, repeat across sites or seasons, and investigate differential missingness before recommending adoption.
* **Economics.** Convert actual component costs to CU per usable row metre after trimming. Per-hectare row costs = CU/m × 10,000 / row pitch in metres. The plot margin additionally includes measured crew time and water costs. Usual-practice cover costs enter that comparator’s ledger. Prices and minimum gains are editable, common farm overheads are excluded. Wetting, residue and operator clearance can veto an otherwise profitable strip.
* **Mechanism.** For the first trial keep irrigation, fertilizer and seed consistent within blocks. Geometry, shading and slow nutrient inputs may all contribute. The [field protocol](website/products/wool-ridge/kit/index.html#field) describes optional shade-matched and wool-amendment control trials.

## Fabricate and test

[Measure the crown and generate both templates](website/products/wool-ridge/kit/index.html) · [Print the batch, bench, trial and decision sheets](website/products/wool-ridge/kit/sheets.html) · [Read the primary evidence](website/products/wool-ridge/evidence.html).

First borrow field soil, a short drip lateral and a small fleece sample. Try two 0.60 m coupons and matched controls. Deliver a measured 1.00 L to each under matched starting conditions. Measure arrival at a predeclared root-zone point, collect runoff and compare drying over three wet/dry cycles. Time laying and lifting and pass a stopped-tool profile by hand. A missed target, excessive labour or a snag sends the design back for revision. Record lost fibre and visible residue through harvest. Field biodegradation, Egyptian supply, partner costs and harvesting compatibility remain open.

## Optional georeferenced reference

[Run the canopy reference check](website/products/wool-ridge/reference.html). Its separate example uses its own surveyed geometry and four blocks. The normalized CSV adapter requires dated plots, calibrated observations and matching spatial support. The synthetic pass accepts 11 of 12 observations and rejects one crossing a boundary. It compares NDVI against a training-mean baseline using held-out blocks. A matching identifier alone cannot verify camera calibration. The operator must verify the source imagery and survey. Manual measurements remain sufficient.

## Verification and delivery

[Wide preview](preview/wide-synthetic.png) · [Narrow preview](preview/narrow-synthetic.png) · [Staged integration and route ownership](integration/README.md).

A clean Chrome profile exercised the worked comparison, blank field creation, grading, a zero-volume failure case, both template modes and rejection of impossible dimensions, and the synthetic canopy audit. Screens were inspected at 1440 and 390 CSS pixels. Local file links and downloadable assets are covered by the Node checks. The product has its own static-assets Worker. Its deployment configuration is wrangler.json. The shared homepage catalog and species-project index are maintained in their respective repositories.

Fixtures are generated examples with no partner observations, identities or third-party datasets. The illustration and patterns were created for this project. The evidence page links to source studies and supplier guidance.

