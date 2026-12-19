import designCatalogue from './design-catalogue.js';
import { INTEGRATED_HANDLE, designParts, partPrice, catalogueParts, isApplianceGap, GAP_NAMES } from './designparts.js';
import DESIGN_CATALOGUE from './design-catalogue.js';
import { GLASS_CATALOGUE, GLASS_USES, GLASS_NOTE, GLASS_CHECKED, glassSeeds, glassSeedExists } from './glass-catalogue.js';
import { ACCESSORY_CATALOGUE, ACC_CATEGORIES, ACC_NOTE, ACC_CHECKED, accCatalogueSeeds } from './accessories-catalogue.js';
// واجهة التطبيق: شاشات عربية RTL، موبايل أولًا، وكل حاجة من غير نت.
import { DEFAULT_SETTINGS, cloneSettings, migrateCutAllowance, migrateRubberWeight, mergeSettings } from './settings.js';
import { quickRun, quickDoors, quickKitchen, quickUnits, quickText, KITCHEN_SHAPES, FILLS, runsOfShape, runCountOfShape, kitchenOrderSpecs } from './quickkitchen.js';
import { ORDER_STEPS, stepIndex, stepMissing, stepDone, firstOpenStep, stepPrice, canGoTo, stepsSummary, profileEstimateTag, priceEstimateTag, priceEstimateShort } from './steps.js';
import { emptyDraft, defaultUnit, computeOrder, egpIn, unitSizeState, orderChecklist, deliveryState, arDate, arTime, arDigits, arDigitsKeepingPhones, arDatesInText, looksLikePhone, looksLikeCode, orderRecord, ordersSummary, validateCustomer, egp, egpMinus, setMoneyCurrency, moneyCurrency, todayISO, uid, maintenanceTotals, MAINT_STATUS, maintenanceStatusName, orderWarranty, warrantyState, pctLabel, ORDER_STAGES, stageOf, stageNameOf, nextStageOf, moveOrderStage } from './model.js';
import * as db from './db.js';
import { STORES } from './db.js';
import { nextInvoiceNumber, invoiceFromOrder, invoiceReadiness, addPayment, customerAccount, STATUS_LABEL, withDocumentedPaid, paidFromDocs, applyDocumentedPaid } from './invoice.js';

// اللون الافتراضي لأعواد ترجع للمخزون لو الوحدة من غير لون مسجل
const DEFAULT_COLOUR = 'أبيض';
import { applyPrice, priceAge, priceMetaOf, historyFor, num, priceOrNull, priceFieldValue, numInput } from './pricemeta.js';
import { shareInvoiceImage } from './share.js';
import { printThermal, printWorkOrderThermal, printerError, paperMmOf, PAPER_WIDTHS } from './thermal.js';
import { shareUnitVideo, videoSupported } from './video.js';
import { wageAmount, workerStatement, workersSummary, wageSplit } from './workers.js';
import { attendancePay, monthAttendance, daySheet, markDay, statusOf, stdHoursOf } from './attendance.js';
import { addExpense, expensesInMonth, monthlyReport, overheadForMonth, monthlyProfit, prefillRecurring } from './overheads.js';
import { drawUnit, drawOrder, orderImage, drawDesign, designYaw } from './scene3d.js';
import { newDesign, syncDesignUnits, mergeOpeningUnits, ensureDesignRoom, wizardOrderRecord, longestWall, widestRunCm, designTotals, designHash, touchDesign, designIsNewerThanOrder, orderDraftFromDesign, designAsOrder, designDraftForOrder, designOrderDiff } from './designs.js';
import { ROOM_SHAPES, OPENING_KINDS as ROOM_OPENING_KINDS, newRoom, UNIT_LIBRARY, placeUnit, applyRoomFinish, resizePlaced, removePlaced, wallLengthCm, wallAngleDeg, dimensionChain, roomPerimeterCm, roomAreaM2, setWallLength, setCornerAngle, addOpening, moveOpening, openingsToUnits, allPlaced, nearestWall, movePlacedToWall } from './rooms.js';
import { fieldKey, fieldRecord, setField, fieldProgress, sizeWarning, applyToUnits, sizeLabel } from './field.js';
import { divisionRows, divisionLeaves, divisionHeights, divisionProblems, setDivisionRows, divisionSummary } from './divisions.js';
import { stockValuation, COST_METHODS, costMethodName } from './costing.js';
import { warehousesOf, warehouseName, warehouseRecord, stockTransferRecord, transferProblems, transferBars, MAIN_WAREHOUSE_ID } from './warehouses.js';
import { currenciesOf, currencyOf, rateOf, toBase, fromBase, fxLine, BASE_CODE, WORKSHOP_CURRENCIES, DEFAULT_WORKSHOP_CURRENCY, workshopCurrency, rebaseCurrencies } from './currencies.js';
import { instalmentPlan, planTotal, instalmentStatus, overdueAmount, INSTALMENT_LIMITS } from './instalments.js';
import { materialList, settingsForMaterial } from './materials.js';
import { marbleList, addMarble, removeMarble, setMarblePrice, marbleSpec, MARBLE_EDGES, marbleTakeoff } from './marble.js';
import { translateUi, watchUi } from './ui-map.js';
import { BUNDLED_FINISHES, finishesOf, finishOptions, finishPriceNote, resolveColourName, ensureFinishes, addFinish, setFinish, removeFinish, finishPrice, finishKind, plainPrice, setPlainPrice } from './finishes.js';
import { equationLines, equationSource, ruleSetSource, basisNote } from './equations.js';
import { methods, methodName, defaultMethod, collectionsByMethod, collectionRecord, depositRecord, supplierTotals, supplierStatement, reversalRecord, reversalOf } from './payments.js';
import { materialsReport, reportSheets, modelsRows, projectRows } from './matreport.js';
import { buildXlsx, xlsxFileName } from './xlsx.js';
import { parseConsumablePrices, applyConsumablePrices, purchaseTotal, purchaseSummary } from './consumables.js';
import { matchByProfile, tableRows, toRules, systemKeyFor, SOURCES, DEDUCTIONS, CONFLICTS, byId as deductionById, deductionFor, bySystem, quickCut, calcRow, cutListFor, MISSING_PROFILES, SAMPLE_NOTE, WORKSHOP_WARNING, KITCHEN_CODES, KITCHEN_UNITS, KITCHEN_CONSTS, calcKitchen } from './deductions.js';
import { layoutKitchen } from './kitchenlayout.js';
import { markOrigins, exportCatalog, catalogText, parseCatalog, planImport, applyImport, touchProfile } from './catalog.js';
import { profileList, newProfile, parsePriceList, MATERIAL_KINDS, materialName, profileLabel, num as pnum } from './profiles.js';
import { calibrate } from './calibrate.js';
import { makeBackup, checkBackup, backupSummary, backupFileName, BACKUP_STORES, BACKUP_STORE_NAMES, encryptBackup, decryptBackup, isEncryptedBackup, ENCRYPTED_BACKUP_LIMIT, backupRecordsWithMedia, validatedRestoreData, backupErrorKind, encodeBackupFile, decodeBackupPayload, backupMissingStores } from './backup.js';
import { saveSnapshot, listSnapshots, latestSnapshot, getSnapshot, deleteSnapshot, daysSince, needsAutoSnapshot, backupWarning, storageFailed } from './snapshots.js';
import { t, setLang, getLang, langDir, applyDocumentLang, LANGS, fmtNum, hasKey } from './i18n.js';
let designModule;
let disposeDesign;
const loadDesignModule=()=>designModule ||= import('./design.js').catch(err=>{designModule=null;throw err;});
import { savePhotoFile, dropPhoto, hydratePhotos, photoImage, photoUrl, putPhoto, photoFile, mediaId } from './media.js';
import { attachOrderPhoto, listOrderPhotos, groupByOpening, deleteOrderPhoto } from './openingphotos.js';
import { snapshotOf, diffSnapshots, summarize as summarizeDesign, addRevision, revisionsOf, revisionById, shouldLog, compareRevisions } from './designlog.js';
import { STAGE_KEYS, STAGE_NAMES, guideFor, guideRows } from './stageguide.js';
import { STAGES as PIPE_STAGES, OPEN_STAGES as PIPE_OPEN, newLead, moveStage, setFollowUp, linkOrder, canConvert, leadsByStage, pipelineTotals, needsFollowUp, stageName as pipeStageName } from './pipeline.js';
import { GALLERY_STORE, galleryRecord, filterGallery, galleryStats, galleryFileName } from './gallery.js';
import { compareSuppliers, cheapestSplit, needSupplierOptions, pricePerMeter } from './prices.js';
import { supplierPricesXlsx, readFirstSheet, validateSupplierPriceRows } from './supplierxlsx.js';
import { CATEGORIES, categoryName, catalogOf, newCatalogItem, upsertItem, removeItem as removeCatalogItem, applyCatalogPrices, parseLink, linkValue, needsForItems, supplyRequest, priceState, accessoryBalances, accessoryLeft, accessoryMoves, accessoryAvgCost, accessoryValuation, accessoryIssueCost, openingAdjustments, accessoryIssueRecord, appendAccessoryIssue, accessoryIssuedForOrder } from './accessories.js';
import { WALLS, OPENING_KINDS } from './room.js';
import { orderTakeoff } from './takeoff.js';
import { rangeReport, taxReport, stockPeriodReport, taxRate } from './reports.js';
import { monthPayroll, monthsWithWork } from './payroll.js';
import { filterSuppliers, supplierBalanceLabel, supplierCategories } from './suppliersearch.js';
import { minOffcutMm, offcutsToRecord, usableOffcuts, offerOffcut, offcutStats, markOffcutsUsed } from './offcuts.js';
import { allocateReservations, reservedByGroup } from './reservations.js';
import { purchaseRequest, purchaseFromOrder, purchaseLinesFromOrder, poProgress, receiveInto, poSummary } from './purchaseorders.js';
import { orderReadiness } from './readiness.js';
import { orderProfit, orderWagesOf } from './orderprofit.js';
import { todaySummary } from './today.js';
import { colourMatrix, colourExtra, setColourExtra, applyColourPrices, unitColourLabel, applyColourChoice, makersOf, catalogueColour, searchColours, searchMakers, colourChoiceLabel, isFabricUnit, COLOUR_TYPES, CATALOGUE, CATALOGUE_CHECKED, CATALOGUE_NOTE } from './colours.js';
import { orderLabels, barcodeSvg, numberedCutList } from './labels.js';
import { agingReport, BUCKETS } from './aging.js';
import { STAGES, stageName, stageIndex, deliveryOf, setStage, scheduleInstall, pendingInstall, installSchedule, crewLoad, stageSummary } from './install.js';
import { SHAPES, unitFromShape, shapeRulesFor } from './shapes.js';
import { paintingBatch, paintingReturn, batchProgress, paintingSummary, paintingMovements, paintingScrap } from './painting.js';
import { quoteVersion, nextVersionNumber, approveQuote, quoteStatus, diffVersions, versionsOf, draftFromQuote, quoteUsedInOrder } from './quotes.js';
import { glassOrderFor } from './glassorders.js';
import { customerCascade, cascadeSummary, confirmWord, resetPlan, safetyBackupName, RESET_WORD, CUSTOMER_DELETE_WORD, RESET_STORES } from './dataadmin.js';
import { planDepositMigration, applyDepositMigration, migrationLogEntry, addActivity } from './paymigrate.js';
import { measurementsFromOrder, measurementsOf, lastMeasurements, suggestOpenings, measurementsSummary } from './measurements.js';
import { datasets, toCSV, csvBlobText, csvFileName } from './export.js';
import { guidesWithVideos, setVideo } from './help.js';
import { ask, SUGGESTIONS, dataAnswer, requestIntent, requestMatches } from './assistant.js';
import { applyWorkshopPrices, priceSourceLabel, WORKSHOP_PRICES, WORKSHOP_PRICE_LABEL, PROVISIONAL_PRICES, PROVISIONAL_LABEL } from './workshop-prices.js';
import { applyCatalogItem, searchCatalog, catalogFacets, isWarned, isSaleOnly, hasPrice, listedLabel, notFoundList, LISTED_SOURCE, catalogDisplay } from './catalogpick.js';
import { LASER_PROFILES, LASER_STATUS, bluetoothSupported, parseReading, readingForField, readingNote } from './laser.js';
import { countRefs, movedTotal, PROFILE_MERGES, findProfileKey } from './profilemerge.js';
import * as COSTSET from './costsettings.js';
import { WAGE_KINDS, OVERHEAD_KINDS, overheadRates, overheadTotal, wageWarning, minWageFor, scrapSuggestion, suggestedLabour, costFlags, DEFAULT_WORK_DAYS, wagesOf } from './costsettings.js';
import { installArabicInputs } from './digits.js';
import { DEFAULT_TAX_RATE, grossReturnTax, taxApplies, computeTax } from './tax.js';
import { OFFLINE_ONLY, OFFLINE_NOTE } from './offline-mode.js';
import { syncBoot, noteLocalWrite, syncNow, syncInfo, statusText, syncConfigured, pairDevice, createPairing, remoteDevices, revokeDevice, signOutSync, setAutoSync, startAutoSync, conflictsList, resolveConflict, activateDevice, cloudSnapshotUpload, cloudSnapshotList, cloudSnapshotGet } from './synclocal.js';
import { conflictRows, firstConflictIndex, conflictAt } from './syncconflicts.js';
import { orderDisplayTotal } from './orderdisplay.js';
// قراءة دفاعية: لو المتصفح لقط نسخة قديمة من costsettings.js من كاشه (بيحصل في
// أول دقايق بعد أي رفعة)، الموديول مايقعش والتطبيق يفتح عادي بالقيم الافتراضية.
const DEFAULT_WAGE_LABEL = COSTSET.DEFAULT_WAGE_LABEL || 'تقديري — أرقام منشورة (القاهرة، ديسمبر ٢٠٢٦)';
const DEFAULT_WAGES = COSTSET.DEFAULT_WAGES || { alu_tech: 650, helper: 325, painter: 550 };
import { pendingProfiles, addProfile, profileAddWarning, NEW_PROFILES } from './newprofiles.js';
import { PROD_STAGES, stageName as prodStageName, productionOf, markStage, setDueDate, setBench, openForProduction, benchPlan, deliveryRisk, RISK_LABEL } from './production.js';
import { BENCH_STAGES, parseScan, scanRecord, benchBoard, nextStageFor } from './bench.js';
import { remakeRecord, remakeCost, remakesOf, orderRemakeSummary, remakeReport, remakeReasons } from './remake.js';
import { repsOf, commissionReport, assignRep, repRecord } from './reps.js';
import { alternativeProfiles, alternativeColours, alternativesTable } from './alternatives.js';
import { altGroupOf, altSiblings, altName, makeAlternative, approveAlternative, approvedAlternative, compareAlternatives, comparisonPaperRows } from './design-alts.js';
import { planImage, renderImage } from './design-print.js';
import { previewImport, importCustomers, importItems, reconcileReport } from './importing.js';
import { dashboardData } from './dashboard.js';
import { arcFromChord, cutAnglesForArc, rollingLength, checkCurvedGlass, archUnit } from './arcs.js';
import { wasteReport, wasteFromCut } from './waste.js';
import { UNITS, unitOf, fromMm, toMm, formatMm, checkUnit, checkOrderUnits } from './units.js';
import { DOC_KINDS, TEMPLATES, checkLogoFile, brandHeader, templateFor, printDocument, workOrderRows, WORK_ORDER_HEAD } from './branding.js';
import { quoteSheet } from './quote-sheet.js';
import { ROLES, roleName, canAccess, userRecord, verifyPin, usersOf, lockEnabled, addUser, removeUser, canRemoveUser, ownerPin, setOwnerPin, clearAllPins } from './access.js';
import { deviceFingerprint, shortCode, verifyCode, licenseState, hasPro, PRO_FEATURES } from './license.js';
import { translateDom } from './en-extra.js';
import { EG_GOVERNORATES, governoratesOf } from './governorates.js';
import { miterAllowanceMm } from './miter.js';
import { SHUTTER_TYPES, SLAT_TYPES, shutterSettings, slatCount, shutterReport } from './shutter.js';
import { PLEAT_DIRECTIONS, pleatSettings, pleatReport, awningSettings, awningReport } from './shading.js';
import { bestHeights } from './heights.js';
import { HOME_ART } from './homesvg.js';
import { KING_TYPES, kingEntry, filterKings, kingOptions, distanceKm } from './kings.js';
import { storeProduct, storeOrder, paymentMethods } from './store.js';
import { locationOf, mapLink, lonToTileX, latToTileY, tileToLon, tileToLat, tileUrl } from './geo.js';
import { KITCHEN_DEFAULTS, KITCHEN_OPTIONS, kitchenSettings, doorSize, partThicknessMm, cornerAreaCm2, PART_ROLES, unitTemplate, templateAreaCm2, templateSummary } from './kitchens.js';
import { nestSheets } from './sheets.js';
import { customerStatement, statementText } from './statement.js';
import { countRecord, countDiff, adjustmentsFromCount, minOf, setMin, lowStock, lastCount } from './inventory.js';
import { arPlural } from './model.js';
import { treasuryLedger, treasuryMoves, accountsOf, defaultAccountId, accountRecord, transferRecord, reconcileRecord, canTransfer, kindOfAccount, accountForMethod, ACCOUNT_KINDS } from './treasury.js';
import { purchaseInvoiceRecord, deliveriesOfPurchase, purchasesSummary, nextPurchaseNumber } from './purchases.js';
import {
  saleReturnRecord, purchaseReturnRecord, returnableOfInvoice, returnedOfInvoice,
  netCustomerOutstanding, supplierReturnEffect, kindName, RETURN_KINDS
} from './returns.js';
import { buildItem,evalLen } from './geometry.js';
import { kitchenFittings, fittingsOf, FITTING_FIELDS } from './fittings.js';
import {
  deliveryRecord, issueRecord, offcutRecord, stockBalances, stockMoves, planOrder, purchaseOrder,
  glassList, cutMap, issueLinesFromPlan, issuedForOrder, upsertIssue, termsName, TERMS, actualWeight, supplierPrice, roleAr
} from './stock.js';

const state = { settings: null, customers: [], orders: [], invoices: [], workers: [], wages: [], attendance: [], expenses: [], maintenance: [], deliveries: [], issues: [], offcuts: [], supplierPrices: [], returns: [], purchases: [], transfers: [], reconciliations: [], counts: [], adjustments: [], purchaseRequests: [], paintings: [], paintingReturns: [], quotes: [], measurements: [], rooms: [], designs: [], scans: [], remakes: [], counters: { invoice: 0 }, gallery: [], galleryQuery: '', galleryDays: 0, galleryPicked: [], draft: null, day: todayISO() };
// رقم النسخة بيظهر في الإعدادات — عشان نعرف الموبايل شايل أي نسخة لما يحصل خلل
// رقم الإصدار بيتكتب مرة واحدة هنا — بيتغير مع كل بناء (كان v174 والبناء 334)
const APP_VERSION = 'v422 · 2026-12-19';
// رقم الإصدار على window كمان: عشان أي فحص (أو دعم) يعرف النسخة اللي شغالة فعلًا
// من غير ما يفتح الملفات — الفحص من برّه الكود ما كانش شايف غير كاش قديم.
try { window.APP_VERSION = APP_VERSION; } catch (e) { void e; }
// دالة تحديث شاشة تحرير الأمر لما تكون مفتوحة (شوف viewEditor)
let refreshEditor = null;
/** اسم اللون للعرض: الألوان الجاهزة بتتترجم بالقاموس، واللون اللي الورشة سمّته بنفسها بيفضل زي ما هو.
 *  القيمة المخزّنة والمقارنات بتفضل بالاسم العربي — الترجمة للعرض بس. */
function finishLabel(f) {
  const key = 'finish.' + ((f && f.key) || '');
  const bundled = BUNDLED_FINISHES.find((b) => b.key === (f && f.key));
  if (bundled && f && String(f.name) === String(bundled.name) && hasKey(key)) return t(key);
  return (f && f.name) || '';
}

const $ = (s, r = document) => r.querySelector(s);
const view = () => $('#view');

// ===== الأرقام في الواجهة: كل رقم معروض عربي، واللي بيتكتب في الخانة بيفضل زي ما هو =====
// مكان واحد بيمشي عليه كل شاشة وكل شيت وكل رسالة، فمستحيل شاشة تطلع أرقام إنجليزي وسط عربي.
const NO_LOCALIZE = new Set(['INPUT', 'TEXTAREA', 'SCRIPT', 'STYLE']);
function localizeDigits(root) {
  // الأرقام بقت لاتينية في كل البرنامج — التحويل للعربي اتشال (الصفر العربي بيترسم نقطة)
  if (root) return;
  if (!root || getLang() !== 'ar') return;
  const doc = root.ownerDocument || document;
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const text = node.nodeValue || '';
    if (!/[0-9]/.test(text)) continue;
    try {
      const el = node.parentElement;
      if (!el || NO_LOCALIZE.has(el.tagName) || el.closest('[data-latin]') || el.closest('svg')) continue;
      // التليفونات وأكواد الأصناف والباركود بتفضل لاتيني: بتتطلب وبتتنسخ
      const localized = arDigitsKeepingPhones(arDatesInText(text));
      if (localized !== text) node.nodeValue = localized;
    } catch (e) { void e; }
  }
}
/**
 * مفتاح الأمان: أي شاشة بتحط HTML في #view بيعدي على تحويل الأرقام فورًا،
 * فمفيش شاشة جديدة تقدر تطبع رقم إنجليزي وتنسى تنادي الدالة.
 */
// المزامنة: أي كتابة على مستند بيتسجل في الطابور، والرفع بيحصل في الخلفية.
// لو المزامنة مش مفعّلة، الدالة بترجع على طول والتطبيق زي ما هو.
db.onWrite((store, value, deleted) => { noteLocalWrite(store, value, deleted); });

function installViewLocalizer(el) {
  const desc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  if (!desc || !el || el.dataset.localizerOn) return;
  Object.defineProperty(el, 'innerHTML', {
    configurable: true,
    get() { return desc.get.call(el); },
    set(v) { desc.set.call(el, v); localizeDigits(el); localizeDateInputs(el); }
  });
  el.dataset.localizerOn = '1';
}

/**
 * حقول التاريخ: المتصفح بيرسم `input type=date` بصيغة إنجليزية (12/12/2026).
 * القاعدة إن التاريخ يظهر عربي، فكل حقل تاريخ بياخد سطر تحته بالتاريخ العربي
 * بيتحدّث مع أي تغيير. الحقل نفسه بيفضل للاختيار، والسطر العربي هو اللي بيتقري.
 */
function localizeDateInputs(root) {
  if (!root || getLang() !== 'ar') return;
  const inputs = root.querySelectorAll ? root.querySelectorAll('input[type="date"]') : [];
  for (const inp of inputs) {
    try {
      if (!inp.getAttribute('lang')) inp.setAttribute('lang', 'ar-EG');
      let label = inp.parentElement && inp.parentElement.querySelector(':scope > [data-datelabel]');
      if (!label) {
        label = document.createElement('div');
        label.className = 'muted';
        label.setAttribute('data-datelabel', '1');
        label.style.fontSize = '12px';
        label.style.marginTop = '2px';
        inp.insertAdjacentElement('afterend', label);
      }
      // السطر العربي بيتعبّى فورًا مش بعد تغيير — عشان يبان مع أول رسم للشاشة
      const paint = () => { label.textContent = inp.value ? arDate(inp.value) : ''; };
      if (!inp.value && inp.getAttribute('value')) paint();
      if (!inp.dataset.dateBound) {
        inp.dataset.dateBound = '1';
        inp.addEventListener('change', paint);
        inp.addEventListener('input', paint);
      }
      paint();
    } catch (e) { void e; }
  }
}

/** يشتغل على أي حاجة بتتحط في الصفحة بعد كده (شيت، رسالة، إعادة رسم) */
// ===== الليزر البلوتوث: القراءة بتدخل الخانة النشطة بس =====
// مفيش دعم بلوتوث = مفيش زرار خالص، والإدخال اليدوي زي ما هو.
let laserTarget = null;
let laserDevice = null;

function laserButton() {
  let b = document.getElementById('laserBtn');
  if (!b) {
    b = document.createElement('button');
    b.id = 'laserBtn';
    b.type = 'button';
    b.setAttribute('aria-label', 'قراءة من الليزر');
    b.textContent = '📏';
    b.style.cssText = 'position:fixed;inset-inline-end:14px;bottom:78px;z-index:60;width:46px;height:46px;border-radius:50%;border:none;background:#0f4c46;color:#fff;font-size:20px;box-shadow:0 3px 10px rgba(0,0,0,.25);display:none';
    b.onclick = () => laserRead();
    document.body.appendChild(b);
  }
  return b;
}

function showLaserButton() {
  const b = laserButton();
  const show = !!laserTarget && bluetoothSupported() && document.body.contains(laserTarget);
  b.style.display = show ? 'block' : 'none';
}

async function laserRead(target = laserTarget) {
  if (!target || !document.body.contains(target)) return;
  if (!bluetoothSupported()) { toast(t('laser.unsupported')); return; }
  const btn = laserButton();
  btn.textContent = '…';
  try {
    if (!laserDevice || !laserDevice.gatt.connected) {
      laserDevice = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: [] });
    }
    const server = await laserDevice.gatt.connect();
    const services = await server.getPrimaryServices();
    let reading = null;
    for (const svc of services) {
      let chars = [];
      try { chars = await svc.getCharacteristics(); } catch (e) { chars = []; }
      for (const ch of chars) {
        if (!ch.properties || !ch.properties.read) continue;
        try {
          const v = await ch.readValue();
          const res = parseReading(v.buffer ? v.buffer.slice(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength) : v);
          if (!res.error) { reading = res; break; }
        } catch (e) { /* خاصية مش مقروءة */ }
      }
      if (reading) break;
    }
    if (!reading) { toast(t('laser.noReading')); return; }
    if (!document.body.contains(target)) return;
    const fieldUnit = /mm/i.test(target.dataset.unit || '') ? 'mm' : 'cm';
    const out = readingForField(reading.raw, fieldUnit);
    if (out.error) { toast(t('laser.rejected', { v: String(reading.raw) })); return; }
    target.value = String(out.value);
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
    const holder = target.parentElement;
    if (holder) {
      let note = holder.querySelector('[data-lasernote]');
      if (!note) { note = document.createElement('div'); note.setAttribute('data-lasernote', '1'); note.className = 'muted'; note.style.fontSize = '11px'; target.insertAdjacentElement('afterend', note); }
      note.textContent = t('laser.note', { v: arDigits(out.value) });
    }
    toast(t('laser.done'));
  } catch (err) {
    toast(t('laser.failed'));
  } finally {
    btn.textContent = '📏';
    showLaserButton();
  }
}

function installLaser() {
  if (!bluetoothSupported()) return;   // مفيش زرار، الإدخال اليدوي زي ما هو
  document.addEventListener('focusin', (e) => {
    const el = e.target;
    const ok = el && el.tagName === 'INPUT' && /^(number|text|tel)$/.test(el.type) && !el.dataset.noLaser;
    laserTarget = ok ? el : null;
    showLaserButton();
  });
  document.addEventListener('focusout', () => { setTimeout(showLaserButton, 150); });
}

function watchDigits() {
  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') {
        if (m.target.parentElement) localizeDigits(m.target.parentElement);
        continue;
      }
      for (const n of m.addedNodes) {
        if (n.nodeType === 1) { localizeDigits(n); localizeDateInputs(n); }
        else if (n.nodeType === 3 && n.parentElement) localizeDigits(n.parentElement);
      }
    }
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
}

// أنواع الوحدات والأدوار في شاشة التصميم (نفس مفاتيح kitchen3d.js)
const KITCHEN_TIERS = [
  { key: 'base', name: 'أرضية' }, { key: 'wall_low', name: 'معلقة تحت' },
  { key: 'wall_high', name: 'معلقة فوق' }, { key: 'tall', name: 'دولاب' }
];
const KITCHEN_KINDS = [
  { key: 'door', name: 'درف' }, { key: 'drawers', name: 'أدراج' }, { key: 'sink', name: 'حوض' },
  { key: 'rack', name: 'مطبقية' }, { key: 'shelves', name: 'رفوف مكشوفة' }, { key: 'fridge', name: 'ثلاجة' },
  { key: 'washer', name: 'غسالة' }, { key: 'microwave', name: 'مايكروويف' }, { key: 'hob', name: 'بوتاجاز/مسطح' },
  { key: 'hood', name: 'شفاط' }, { key: 'oven', name: 'فرن مبني' }, { key: 'corner', name: 'وحدة زاوية' },
  { key: 'dressing', name: 'دريسنج' }, { key: 'niche', name: 'نيش' }, { key: 'trolley', name: 'ترولي' },
  { key: 'cupboard', name: 'دولاب' }
];

const ORDER_STATUS = ORDER_STAGES;
const statusName = (k) => stageNameOf(k);

// نسخة من كتالوج البرنامج وقت التحميل — عشان لو الإعدادات اتغيّرت في الذاكرة
// يفضل تعليم «ده من الكتالوج» شغال
const BUNDLED_PROFILES = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.profileSystems || {}));

// اسم نوع الشغل للعرض: القاموس الأول (بيتغير مع اللغة)، وبعده الاسم اللي في الإعدادات،
// وبعده المفتاح نفسه. مفيش اسم نوع بيتطبع بالمفتاح الإنجليزي على الشاشة أو الورقة.
function systemName(key, code = null) {
  if (!key) return '';
  const k = String(key);
  const dk = 'sys.' + k;
  if (code) return hasKey(dk, code) ? t(dk, null, code) : (((state.settings.systems || {})[k] || {}).name || k);
  if (hasKey(dk)) return t(dk);
  return ((state.settings.systems || {})[k] || {}).name || k;
}

/** اسم البند في ورقة العميل: الاسم اللي الورشة كتبته بيفضل زي ما هو،
 *  والاسم المتولّد تلقائيًا (نوع الشغل + عدد الدرف) بيتترجم مع لغة المستند. */
function docItemName(it, code) {
  const raw = (it && (it.name || (it.system ? systemName(it.system, code) : ''))) || '';
  if (code !== 'en' || !raw) return raw;
  // اسم إنجليزي أصلًا؟ سيبها
  if (!/[\u0600-\u06FF]/.test(raw)) return raw;
  // الاسم المتولّد «وحدة مطبخ 2 درفة» بيتترجم؛ الاسم اللي الورشة كتبته بيفضل زي ما هو
  const keys = Object.keys((state.settings && state.settings.systems) || {});
  for (const k of keys) {
    const sysAr = systemName(k, 'ar');
    if (sysAr && raw.startsWith(sysAr)) {
      const rest = raw.slice(sysAr.length).trim();
      const m = rest.match(/^(\d+)\s*درفة$/);
      return systemName(k, 'en') + (m ? ` · ${m[1]} doors` : (rest ? ' ' + rest : ''));
    }
  }
  return raw;
}
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, 2200);
}
const customerOf = (id) => state.customers.find((c) => c.id === id) || null;

async function boot() {
  const saved = await db.loadSettings();
  state.workshops = await db.getAll('workshops');
  if (!state.workshops.length) {
    const w = { id: 'ws-main', name: (saved && saved.workshop && saved.workshop.name) || 'ورشتي',
      phone: (saved && saved.workshop && saved.workshop.phone) || '', address: '', manager: '', taxId: '', crn: '',
      createdAt: new Date().toISOString(),
      settings: saved || cloneSettings(DEFAULT_SETTINGS) };
    await db.put('workshops', w);
    state.workshops.push(w);
  }
  const cur = await db.get('settings', 'current');
  state.current = (cur && cur.value && state.workshops.some((w) => w.id === cur.value.workshopId))
    ? cur.value.workshopId : state.workshops[0].id;
  state.settings = state.workshops.find((w) => w.id === state.current).settings;
  // خط الأساس للدمج: أي حقل يختلف عن النسخة دي بعد كده يبقى الشاشة هي اللي غيّرته
  state.settingsBase = structuredClone(state.settings);
  // معرّف التثبيت: أساس بصمة الجهاز اللي كود التنشيط مربوط بيها — بيتولد مرة ويفضل مع الورشة
  if (!state.settings.installId) {
    state.settings.installId = `inst-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    try { await saveWorkshop(); } catch (err) { void err; }
  }
  // ترحيلات الإعدادات: بتشتغل مرة عند الفتح، وبتحفظ بس لو غيّرت حاجة
  try {
    let changed = false;
    if (migrateRubberWeight(state.settings)) changed = true;
    if (changed) await saveWorkshop();
  } catch (err) { void err; }

  try { state.fingerprint = await deviceFingerprint(state.settings.installId); } catch (err) { state.fingerprint = ''; void err; }
  syncAdSlot();
  window.addEventListener('online', syncAdSlot);
  window.addEventListener('offline', syncAdSlot);
  // تحقق من الترخيص عند كل فتح: التوقيع + بصمة الجهاز. لو فشل، الباقة ترجع مجانية
  // (من غير ما نمسح الكود — الورشة تقدر تعيد التفعيل).
  if (state.settings.license && state.settings.license.code) {
    try {
      const chk = await verifyCode(state.settings.license.code, state.fingerprint);
      // بصمة مختلفة = جهاز/ورشة تانية (البصمة بقت معرّف التثبيت بس، فتحديث المتصفح مابيغيّرهاش).
      // قبول كود ببصمة مختلفة معناه كود واحد يشغّل أكتر من ورشة — مرفوض.
      if (!chk.ok) {
        state.settings.license = { ...state.settings.license, verified: false, why: chk.why };
        try { await saveWorkshop(); } catch (err) { void err; }
      } else if (state.settings.license.verified !== true) {
        state.settings.license = { ...state.settings.license, verified: true, payload: chk.payload, why: null };
        try { await saveWorkshop(); } catch (err) { void err; }
      }
    } catch (err) { void err; }
  }
  state.license = licenseState(state.settings);
  // الورشة اللي استخدمت البرنامج قبل ما نضيف قطاعات/أنواع جديدة لازم تشوفها من غير ما تعدّل حاجة عندها
  const originsChanged = markOrigins(state.settings, BUNDLED_PROFILES, 1);
  // كل قطاع لازم يبقى له قايمة ألوان محفوظة (ألوان بس، من غير أسعار)
  const finishesChanged = ensureFinishes(state.settings);
  const supplierChanged = applySupplierWeights(state.settings);
  const supplierAcc = applySupplierAccessories(state.settings);
  const barWeightsChanged = applyBarWeights(state.settings);
  const menaSashChanged = applyMenaSashRule(state.settings);
  const documentedChanged = applyDocumentedDefaults(state.settings);
  // سماحية القص القديمة كانت بالسنتيمتر (٥ سم = ٥٠ مم لكل طرف) — خطأ وحدة بيتصلح مرة واحدة
  const cutAllowanceMigrated = migrateCutAllowance(state.settings);
  if (mergeNewDefaults(state.settings) || originsChanged || finishesChanged || supplierChanged || supplierAcc || barWeightsChanged || menaSashChanged || documentedChanged || cutAllowanceMigrated) {
    const w = state.workshops.find((x) => x.id === state.current);
    w.settings = state.settings;
    await db.put('workshops', w);
    await db.saveSettings(state.settings);
  }
  // أسعار الورشة (قايمة مينا في workshop-prices.js): بتتحدّث في القطاعات الموجودة،
  // والتغيير بيتسجل في settings.priceUpdates عشان يظهر على الشاشة — مش تعديل صامت.
  try {
    // ١) الأسعار التقديرية (مصدرها مكتوب تقديري) — ٢) أرقام الورشة الحقيقية لو موجودة
    const provRes = applyWorkshopPrices(state.settings, { prices: PROVISIONAL_PRICES, source: 'estimate', label: PROVISIONAL_LABEL });
    state.settings = provRes.settings;
    if (provRes.changed.length) {
      const wv = state.workshops.find((x) => x.id === state.current);
      wv.settings = state.settings;
      await db.put('workshops', wv);
      await db.saveSettings(state.settings);
      state.priceChanged = provRes.changed;
    }
    // UPVC: سعر المتر المنشور من كتالوج Premier بدل التقديري (معلَّم بتاريخه ومصدره)
    try {
      const upvcItems = searchCatalog().filter((i) => /upvc/i.test(String(i.material)) && /إطار/.test(String(i.name_ar)) && Number(i.price_per_meter) > 0);
      // القطاع عندنا نظام سحاب، فبناخد إطار السحاب المنشور؛ ولو مفيش، أول إطار
      const upvcItem = upvcItems.find((i) => /سحاب/.test(String(i.name_ar))) || upvcItems[0];
      // UPVC و PVC برايمر: سعر المتر المنشور من كتالوج Premier (١٠٨–٢٣٣ ج/م)
      for (const key of Object.keys(state.settings.profileSystems || {})) {
        if (!/upvc|pvc/i.test(key) || state.settings.profileSystems[key].priceSource === 'workshop' || !upvcItem) continue;
        const catRes = applyCatalogItem(upvcItem, state.settings, { date: upvcItem.read_date });
        if (catRes.result === 'profile') {
          state.settings = catRes.settings;
          const wc = state.workshops.find((x) => x.id === state.current);
          wc.settings = state.settings;
          await db.put('workshops', wc);
          await db.saveSettings(state.settings);
        }
      }
    } catch (err) { console.warn('upvc price', err); }
    const priceRes = applyWorkshopPrices(state.settings);
    if (priceRes.changed.length) {
      state.settings = priceRes.settings;
      const wp = state.workshops.find((x) => x.id === state.current);
      wp.settings = state.settings;
      await db.put('workshops', wp);
      await db.saveSettings(state.settings);
      state.priceChanged = priceRes.changed;
    }
  } catch (err) { console.warn('workshop prices', err); }
  // جرد افتتاحي مرة واحدة: أرقام المخزون اللي كانت مكتوبة بإيد في الكتالوج بقت
  // مستند تسوية بتاريخ النهارده — الرقم بيفضل زي ما هو، ومصدره يبقى واضح.
  if (!state.settings.accessoryOpeningSeeded) {
    const opening = openingAdjustments(catalogOf(state.settings), todayISO());
    for (const d of opening) {
      d.savedAt = new Date().toISOString();
      d.workshopId = state.current;
      await db.put('accessoryAdjustments', d);
    }
    state.settings.accessoryOpeningSeeded = true;
    const ow = state.workshops.find((x) => x.id === state.current);
    if (ow) { ow.settings = state.settings; await db.put('workshops', ow); }
    await db.saveSettings(state.settings);
  }
  await loadAll();
  // ترحيل عملة المستندات القديمة: كل مستند اتكتب قبل ما العملة تبقى على المستند
  // كان بالجنيه (العملة الوحيدة وقتها) — بنثبّتها عليه بدل ما يعرض بعملة الورشة الحالية.
  // لازم بعد loadAll — قبلها state.orders فاضية والترحيل بيمرّ من غير ما يعمل حاجة.
  try { await migrateDocCurrency(); } catch (err) { void err; }
  state.unfinishedOrders=Object.fromEntries((await db.getAll('settings')).filter(r=>r.key.startsWith('unfinished-order:')).map(r=>[r.key,r.value]));
  const c = await db.get('settings', 'counters');
  state.counters = (c && c.value) || { invoice: 0 };
  // وضع تجربة: ?demo=1 بيحط بيانات مثال لو الجهاز فاضي — للتجربة والمراجعة بس
  if (new URLSearchParams(location.search).has('demo') && !state.customers.length && !state.orders.length) {
    // بيانات المثال ما تعطّلش التطبيق لو حصل فيها خطأ — التطبيق يفتح عادي
    try { await seedDemo(); } catch (err) { console.warn('demo seed', err); }
  }
  // اللغة: بتتقرا من إعدادات الورشة، وبتتطبق على الصفحة (اتجاه + تسميات)
  setLang((state.settings && state.settings.lang) || 'ar');
  // عملة الورشة: بتتقرا من إعداداتها مرة عند الفتح، وكل الأرقام بتطلع بيها
  setMoneyCurrency(workshopCurrency(state.settings && state.settings.currency));
  installArabicInputs();
  db.onWriteError((store, err) => storageErrorBar(err));
  askPersistentStorage();
  // المزامنة اختيارية: بتتفعّل بس لو الورشة سجلت دخول قبل كده
  if (!OFFLINE_ONLY) syncBoot().then(() => startAutoSync()).catch(() => {});
  applyDocumentLang(getLang());
  applyNavLabels();
  const homeEntry=['','#','#/'].includes(location.hash);
  if(homeEntry) history.replaceState(history.state,'',(state.settings.profileChoicesConfirmed===true||state.settings.profileSetupDismissed===true)?'#/':'#/settings/profile-setup');
  route();
  const afterPaint=window.requestIdleCallback || (fn=>setTimeout(fn,350));
  afterPaint(()=>{autoSnapshot();loadDesignModule().catch(()=>{});});
  loadDesignLog();
  loadLeads();
  installViewLocalizer(view());
  localizeDigits(document.body);
  watchDigits();
  installLaser();
  // أول شاشة بتترسم قبل تركيب المفتاح والمراقب، فبنعدّي عليها مرة بعد التركيب
  localizeDigits(view());
  localizeDateInputs(document.body);
  $('#globalAsst').onclick = openGlobalAssistant;
  window.addEventListener('hashchange', route);
  installUnsavedGuard();
  if (!db.isPersistent() && !new URLSearchParams(location.search).has('nodb')) storageGate();
  netDot();
  registerSW();
  // الموبايل بيقفل التاب في الخلفية ويرجّعه بقيمه من غير أحداث — بنعيد الحساب أول ما الشاشة ترجع
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && refreshEditor) refreshEditor();
  });
  window.addEventListener('pageshow', () => { if (refreshEditor) refreshEditor(); });
}

const wid = () => state.current;

// ===== نسخة الرسم (سجل إصدارات التصميم) =====
const designLogKey = () => `designLog:${wid()}`;
// حد أقصى للنسخ لكل تصميم — الأقدم بتتشال لما يزيد
const DESIGN_VERSION_CAP = 20;
const leadsKey = () => `pipeline:${wid()}`;

async function loadLeads() {
  try {
    const row = await db.get('settings', leadsKey());
    state.leads = (row && Array.isArray(row.value)) ? row.value : [];
  } catch (err) { state.leads = []; }
  return state.leads;
}

async function saveLeads(leads) {
  state.leads = leads;
  try { await db.put('settings', { key: leadsKey(), value: leads }); } catch (err) { void err; }
}

function replaceLead(next) {
  return saveLeads((state.leads || []).map((l) => (l.id === next.id ? next : l)));
}

/** تحميل سجل الإصدارات من التخزين (مفتاح جوه مخزن الإعدادات — من غير هجرة). */
async function loadDesignLog() {
  try {
    const row = await db.get('settings', designLogKey());
    state.designLog = (row && Array.isArray(row.value)) ? row.value : [];
  } catch (err) { state.designLog = []; }
  return state.designLog;
}

async function saveDesignLog(log) {
  state.designLog = log;
  try { await db.put('settings', { key: designLogKey(), value: log }); } catch (err) { void err; }
}

/** إصدار جديد للتصميم لو فيه فرق فعلي. بيرجع الإصدار أو null. */
async function logDesignRevision(prevOrder, nextOrder, { kind = 'edit' } = {}) {
  const before = snapshotOf(prevOrder || {});
  const after = snapshotOf(nextOrder || {});
  const changes = diffSnapshots(before, after);
  if (!shouldLog(changes)) return null;
  const log = await loadDesignLog();
  const u = currentUser();
  const res = addRevision(log, {
    at: new Date().toISOString(),
    orderId: nextOrder.id,
    by: (u && u.name) || (state.settings.workshop || {}).name || 'الورشة',
    byId: (u && u.id) || null,
    kind,
    changes,
    summary: summarizeDesign(changes),
    snapshot: before
  });
  await saveDesignLog(res.log);
  state.designPruned = res.pruned || 0;
  return res.entry;
}

/**
 * نسخة للتصميم من حفظ التصميم نفسه (مش من أمر الشغل بس).
 * المقارنة مع آخر نسخة **مسجّلة**، والتعديلات اللي بتحصل في أقل من دقيقتين بتتجمّع في النسخة اللي بعدها —
 * عشان التصميم بيتحفظ لوحده مع كل حركة، ومش عايزين ٤٠ نسخة في دقيقة.
 */
const DESIGN_VERSION_GAP_MS = 2 * 60 * 1000;
async function logDesignSave(design, prevDesign) {
  const orderId = `design:${design.id}`;
  const log = await loadDesignLog();
  const revs = revisionsOf(log, orderId);
  const last = revs[0] || null;
  const after = snapshotOf(designAsOrder(design, state.settings || {}));
  const u = currentUser();
  const by = (u && u.name) || (state.settings.workshop || {}).name || 'الورشة';
  // أول نسخة: بنسجّل حالة التصميم الحالية كمرجع، وبعدها كل نسخة بتتقارن بالمرجع ده
  if (!last) {
    const res0 = addRevision(log, {
      at: new Date().toISOString(),
      orderId,
      by,
      byId: (u && u.id) || null,
      kind: 'create',
      changes: [],
      summary: t('ver.first'),
      snapshot: after,
      designSnapshot: JSON.parse(JSON.stringify(design))
    });
    await saveDesignLog(res0.log);
    return res0.entry;
  }
  const before = last.snapshot || after;
  const changes = diffSnapshots(before, after);
  if (!shouldLog(changes)) return null;
  if (Date.now() - (Date.parse(last.at) || 0) < DESIGN_VERSION_GAP_MS) return null;
  const res = addRevision(log, {
    at: new Date().toISOString(),
    orderId,
    by,
    byId: (u && u.id) || null,
    kind: 'edit',
    changes,
    summary: summarizeDesign(changes),
    snapshot: before,
    // الرجوع بيرجّع التصميم للحالة اللي النسخة دي اتفرّعت منها
    designSnapshot: last.designSnapshot || JSON.parse(JSON.stringify(prevDesign || design))
  });
  await saveDesignLog(res.log);
  return res.entry;
}

/** هل التصميم اتعدل بعد الاعتماد؟ */
function designChangedAfterApproval(log = [], order = {}) {
  const agree = (order.agreement || {}).date;
  const revs = revisionsOf(log, order.id);
  if (!revs.length) return { changed: false, count: 0 };
  if (!agree) return { changed: true, count: revs.length, noAgreement: true };
  const after = revs.filter((r) => String(r.at).slice(0, 10) > String(agree));
  return { changed: after.length > 0, count: after.length };
}

/** تسميات شريط التنقل حسب اللغة. */
function applyNavLabels() {
  const map = { home: 'nav.home', orders: 'nav.orders', customers: 'nav.customers', shop: 'nav.shop', settings: 'nav.settings' };
  for (const a of document.querySelectorAll('#tabs a[data-tab]')) {
    const key = map[a.dataset.tab];
    if (key) a.textContent = t(key);
  }
  const title = document.getElementById('title');
  if (title && !title.dataset.keep) title.textContent = t('nav.home');
}

// ===== نسخ محلية تلقائية =====
/** بيانات النسخة كاملة من الذاكرة/قاعدة البيانات. */
async function buildBackupPayload() {
  const data = { settings: state.settings, counters: state.counters };
  for (const name of BACKUP_STORES) data[name] = await db.getAll(name);
  return makeBackup(data, { workshop: (state.settings.workshop || {}).name || '' });
}

/** نسخة جديدة (تلقائية أو يدوية) + تحديث «آخر نسخة». */
async function takeSnapshot(kind = 'auto') {
  // الصور Blob، وJSON.stringify بيحوّلها {} — النسخة المحلية كانت بتتخزن بدون صور
  // والرجوع ليها كان بيمسح الصور الأصلية. encodeBackupFile بيحوّلها base64 الأول.
  const payload = await encodeBackupFile(await buildBackupPayload());
  const rec = await saveSnapshot(payload, { kind });
  state.lastSnapshot = { at: rec.at, bytes: rec.bytes, id: rec.id };
  return rec;
}

/** عند فتح البرنامج: نسخة واحدة كل يوم، لو التخزين سامح. */
async function autoSnapshot() {
  try {
    const latest = await latestSnapshot();
    state.lastSnapshot = latest || null;
    if (needsAutoSnapshot(latest)) await takeSnapshot('auto');
  } catch (err) { state.snapshotError = String((err && err.message) || err || ''); console.warn('snapshot', err); }
}

/** استرجاع نسخة بعد فحصها (نفس المسار للملف وللنسخة المحلية). */
/** عدد اللي عندي دلوقتي في المخازن اللي بتفرق — للعرض قبل الاسترجاع. */
async function localCounts() {
  // كل مخازن الورشة — كان بيعرض ٥ أسماء ثابتة والاسترجاع بيمسح ٣٩،
  // فالتصميمات والمساقط والمقايسات والصور كانت بتتمسح وهي مش ظاهرة في العدّ.
  const out = {};
  for (const name of BACKUP_STORES) {
    try { out[name] = (await db.getAll(name)).length; } catch (e) { out[name] = 0; }
  }
  return out;
}

async function restorePayload(obj) {
  const c = checkBackup(obj);
  if (!c.ok) return { ok: false, error: c.error };
  const missing = backupMissingStores(obj);
  const skippedPhotos = Number(obj.skippedPhotos) || 0;
  let warn = '';
  if (missing.length) warn += '\nالملف ده نسخة قديمة — مش فيه: ' + missing.map((n) => BACKUP_STORE_NAMES[n] || 'سجل').join('، ') + '.';
  if (skippedPhotos) warn += `\nفيه ${arDigits(skippedPhotos)} صورة مش داخلة في الملف (عدّت حد الحجم).`;
  // الاسترجاع بيستبدل، مش بيضيف: لازم المستخدم يشوف بالأرقام إيه اللي رايح وإيه اللي جاي
  const have = await localCounts();
  const line = (k) => `${BACKUP_STORE_NAMES[k] || k}: عندك ${arDigits(have[k] || 0)} → الملف فيه ${arDigits((c.counts || {})[k] || 0)}`;
  // كل مخزن فيه سجلات عند الطرفين بيتعرض — مش ٥ سطور والمخفي ٣٩٤ سجل
  const shown = BACKUP_STORES.filter((k) => (have[k] || 0) > 0 || ((c.counts || {})[k] || 0) > 0)
    .map(line).join('\n');
  if (!await confirmSheet('استرجاع من ملف — استبدال كامل، مش دمج.\n\n' + shown + warn +
    '\n\nكل اللي عندك هيتمسح ويحل محله اللي في الملف (هتتحفظ نسخة أمان قبل الاسترجاع). نكمل؟')) return { ok: false, canceled: true };
  const data = decodeBackupPayload(obj);
  // نسخ محلية قديمة كانت بتخزن الصور {} — ما نكتبهاش فوق الصور السليمة
  let badPhotos = 0;
  if (Array.isArray(data.stores.media)) {
    data.stores.media = data.stores.media.filter((m) => {
      if (!m || m.blob == null) return true;
      const okBlob = (typeof Blob !== 'undefined' && m.blob instanceof Blob) || typeof m.blob === 'string';
      if (!okBlob) badPhotos += 1;
      return okBlob;
    });
    if (badPhotos) warn += `\n${arDigits(badPhotos)} صورة في النسخة تالفة (نسخة محلية قديمة) — هتتخطى.`;
  }
  // نسخة أمان من الوضع الحالي قبل المسح — ترجع من النسخ اليومية لو حصل غلط
  try { await takeSnapshot('before-restore'); } catch (e) { void e; }
  // معاملة واحدة: يا الاسترجاع كله يتم يا مايحصلش حاجة. قبل كده كان مسح وبعدين كتابة
  // بـtry/catch فاضي — لو الكتابة وقفت في النص، الشغل يضيع والنص يقول «تم».
  try {
    await db.replaceBackupData(data.stores, { skip: missing });
  } catch (err) {
    return { ok: false, error: 'الاسترجاع وقف في النص: ' + ((err && err.message) || 'خطأ غير معروف') + ' — نسخة الأمان موجودة.' };
  }
  // إعدادات الورشة بتيجي من مستند الورشة اللي في الملف نفسه.
  // قبل كده كان بيخلط إعدادات الجهاز الحالي (الفاضية) مع الملف، فتضيع أسعار الورشة
  // والكتالوج وأنواع الرخام — البيانات ترجع والأسعار لأ.
  const restoredWs = await db.getAll('workshops');
  if (restoredWs.length) {
    const keep = restoredWs.find((x) => x.id === state.current) || restoredWs[0];
    state.current = keep.id;
    state.settings = keep.settings || state.settings;
    await db.saveSettings(state.settings);
  } else if (obj.settings && !Array.isArray(obj.settings)) {
    // نسخة قديمة من غير مستند ورشة: نستخدم إعدادات الملف لو كانت كائن
    state.settings = { ...state.settings, ...obj.settings };
    await db.saveSettings(state.settings);
  }
  state.workshops = restoredWs.length ? restoredWs : state.workshops;
  if (obj.counters) { state.counters = obj.counters; await db.put('settings', { key: 'counters', value: state.counters }); }
  await loadAll();
  return { ok: true, summary: backupSummary(obj), missing, skippedPhotos };
}

function encryptedBackupSheet(raw = null) {
  if ($('#secureBackupDialog') || isLocked() || session.role!=='owner') return;
  const active=()=>['#/settings','#/settings/profile-setup'].includes(location.hash) && !isLocked() && session.role==='owner' && dialog.isConnected && dialog.open;
  const dialog=document.createElement('dialog');
  dialog.id='secureBackupDialog';dialog.className='card no-print';
  dialog.style.cssText='width:min(92%,480px);max-height:85dvh;border:1px solid var(--line);color:var(--ink);background:var(--card)';
  dialog.innerHTML=`<form><h2>${t(raw?'backup.restoreTitle':'backup.secureOpen')}</h2><p>${t(raw?'backup.enterHelp':'backup.secureHelp')}</p>
    <label for="secureBackupPw">${t('backup.password')}</label><input type="password" autocomplete="off" id="secureBackupPw" required maxlength="1024" ${raw?'':'minlength="12"'}>
    ${raw?'':`<label for="secureBackupAgain">${t('backup.repeat')}</label><input type="password" autocomplete="off" id="secureBackupAgain" required maxlength="1024" minlength="12">`}
    <p class="muted" role="status" id="secureBackupStatus"></p>
    <button type="submit" class="btn primary block">${t(raw?'backup.check':'backup.prepare')}</button>
    <button type="button" class="btn primary block" id="secureBackupFile" hidden>${t('backup.saveWhere')}</button>
    <button type="button" class="btn primary block" id="secureBackupRestore" hidden>${t('backup.apply')}</button>
    <button type="button" class="btn block" id="secureBackupClose">${t('backup.close')}</button></form>`;
  document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  $('#secureBackupClose',dialog).onclick=()=>dialog.close();
  const form=$('form',dialog), pw=$('#secureBackupPw',dialog), again=$('#secureBackupAgain',dialog), status=$('#secureBackupStatus',dialog);
  const prepare=$('button[type=submit]',dialog),save=$('#secureBackupFile',dialog), restore=$('#secureBackupRestore',dialog);
  let file, plan;
  const reset=()=>{file=null;plan=null;save.hidden=restore.hidden=true;};
  pw.oninput=reset;if(again)again.oninput=reset;
  form.onsubmit=async e=>{
    e.preventDefault();if(!active()||prepare.disabled)return;
    reset();
    if(again && pw.value!==again.value){status.textContent=t('backup.mismatch');return;}
    const password=pw.value;pw.value='';if(again)again.value='';
    prepare.disabled=pw.disabled=true;if(again)again.disabled=true;
    status.textContent=t('backup.wait');
    try {
      if(raw) {
        const payload=await decryptBackup(raw,password);
        const data=validatedRestoreData(payload,db.BACKUP_DATA_STORES);
        const count=Object.values(data).reduce((n,rows)=>n+rows.length,0);
        if(!active())return;
        plan=data;restore.hidden=false;
        status.textContent=`${t('backup.review',{n:count})} ${payload.exportedAt?.slice(0,10)||''}`;
      } else {
        const payload=await backupRecordsWithMedia(await db.readBackupData());
        const bytes=await encryptBackup(payload,password);
        if(!active())return;
        file=new File([bytes],`Warsha-${todayISO()}.warsha`,{type:'application/octet-stream'});
        save.hidden=false;status.textContent=t('backup.ready');
      }
    }catch(err){
      // كلمة سر غلط ≠ ملف تالف ≠ إصدار قديم: كل واحد له رسالة
      if(raw){const kind=backupErrorKind(err);status.textContent=t(kind==='password'?'backup.badPassword':kind==='version'?'backup.oldVersion':'backup.badFile');}
      else status.textContent=t('backup.prepareFailed');
    }
    finally{prepare.disabled=pw.disabled=false;if(again)again.disabled=false;}
  };
  save.onclick=async()=>{
    if(!file||!active())return;
    if(navigator.canShare?.({files:[file]})&&navigator.share){
      try{await navigator.share({files:[file]});status.textContent=t('backup.checkDestination');return;}
      catch(e){if(e.name==='AbortError')return;}
    }
    const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
    status.textContent=t('backup.downloaded');
  };
  restore.onclick=async()=>{
    if(!plan||!active()||restore.disabled)return;
    if(syncConfigured()){status.textContent=t('backup.restoreUnlink');return;}
    restore.disabled=true;
    // نسخة أمان قبل الاستبدال — نفس اللي المسار العادي بيعمله، عشان الغلط يترجع
    try { await takeSnapshot('before-restore'); } catch (e) { void e; }
    // الاسترجاع استبدال كامل بنفس معاملة المسار العادي (replace)، مش دمج
    try{await db.replaceBackupData(plan, { skip: db.BACKUP_DATA_STORES.filter((n) => !(n in plan)) });}
    catch{status.textContent=t('backup.restoreFailed');restore.disabled=false;return;}
    try {
      state.workshops=await db.getAll('workshops');
      const selected=(await db.get('settings','current'))?.value?.workshopId;
      const restored=state.workshops.find(w=>w.id===selected)||state.workshops.find(w=>w.id===wid())||state.workshops[0];
      state.current=restored.id;state.settings=restored.settings;state.counters=(await db.get('settings','counters'))?.value||{invoice:0};
      await Promise.all([loadAll(),loadDesignLog()]);
      session={userId:null,role:'owner',name:''};dialog.close();route();toast(t('backup.restored'));
    }catch{dialog.close();toast(t('backup.restored'));}
  };
  dialog.showModal();
}

/** تنزيل نسخة كملف (وتشارك من الموبايل لو المتصفح بيدعم). */
async function downloadBackupFile(payload, { share = false } = {}) {
  const name = backupFileName((state.settings.workshop || {}).name);
  // الصور بتتكتب base64: أي صورة مش بتتحول لكائن فاضي، واللي عدّى الحد بيتعد ويتقال
  const encoded = await encodeBackupFile(payload);
  const blob = new Blob([JSON.stringify(encoded)], { type: 'application/json' });
  if (share && navigator.canShare && navigator.share) {
    try {
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return { shared: true };
      }
    } catch (err) { if (err && err.name === 'AbortError') return { shared: false }; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return { shared: false, name, skippedPhotos: encoded.skippedPhotos || 0 };
}
const inWs = (r) => (r.workshopId || (state.workshops[0] && state.workshops[0].id)) === wid();

async function loadAll() {
  // قايمة المخازن من db.js نفسها — مفيش قايمة تانية تتنسى فيها مخزن جديد
  const names = STORES.filter((n) => n !== 'settings' && n !== 'workshops' && n !== 'media' && !n.startsWith('sync'));
  const values=await Promise.all(names.map(name=>db.getAll(name)));
  names.forEach((name,i)=>{state[name]=values[i].filter(inWs);});
}

async function switchWorkshop(id) {
  state.current = id;
  state.settings = state.workshops.find((w) => w.id === id).settings;
  await db.put('settings', { key: 'current', value: { workshopId: id } });
  await loadAll();
  state.draft = null;
  toast('الورشة: ' + state.settings.workshop.name);
  location.hash = (state.settings.profileChoicesConfirmed===true||state.settings.profileSetupDismissed===true)?'#/shop':'#/settings/profile-setup';
}

async function saveWorkshop() {
  // كل حفظ بيعيد تعليم أصل القطاعات: كتالوج البرنامج ولا إضافة الورشة
  markOrigins(state.settings, BUNDLED_PROFILES, 1);
  const w = state.workshops.find((x) => x.id === wid());
  let stored = null;
  try { stored = await db.get('workshops', w.id); } catch (e) { void e; }
  const theirs = stored && stored.settings;
  // نسخة التخزين ممكن تكون أحدث من ذاكرة الشاشة (تاب تاني حفظ) — الحقول اللي اتغيّرت هنا بس هي اللي بتتكتب
  w.settings = (theirs && state.settingsBase) ? mergeSettings(state.settingsBase, state.settings, theirs) : state.settings;
  await db.put('workshops', w);
  state.settingsBase = structuredClone(state.settings);
}

async function seedDemo() {
  const c1 = { id: 'demo-c1', name: 'وليد عادل', phone: '01001234567', address: 'المعادي', workshopId: wid(), createdAt: new Date().toISOString() };
  const c2 = { id: 'demo-c2', name: 'محمود عليان', phone: '01112345678', address: 'الشيخ زايد', workshopId: wid(), createdAt: new Date().toISOString() };
  for (const c of [c1, c2]) { await db.put('customers', c); state.customers.push(c); }
  // بيانات المثال بسعر متر وضمان متسجلين، عشان الفاتورة والاتفاق يطلعوا كاملين
  if (!(state.settings.pricing.salePerM2 > 0)) state.settings.pricing.salePerM2 = 3000;
  state.settings.systems.sliding.warrantyMonths = 12;
  state.settings.systems.sliding.warrantyCovered = 'المفصلات والكالون والعجل';
  state.settings.systems.sliding.warrantyExcluded = 'كسر الزجاج وسوء الاستخدام';
  await saveWorkshop();
  await db.saveSettings(state.settings);
  const draft = emptyDraft(c1);
  draft.units = [
    { ...defaultUnit(state.settings, 'sliding'), profileSystem:'mac_jumbo100', id: 'demo-u1', widthCm: 200, heightCm: 120, leaves: 2 },
    { ...defaultUnit(state.settings, 'door'), profileSystem:'ref', id: 'demo-u2', widthCm: 100, heightCm: 220, leaves: 1 }
  ];
  draft.extras = [{ name: 'نقل', amount: 500, qty: 1 }];
  draft.deposit = 3000;
  const computed = computeOrder(draft, state.settings);
  const rec = orderRecord({ ...draft, id: 'demo-o1', status: 'making' }, computed);
  rec.agreement = { status: 'agreed', date: todayISO(), deliveryDate: todayISO(), receivedBy: 'وليد عادل' };
  rec.deliveredAt = todayISO();
  rec.workshopId = wid();
  await db.put('orders', rec);
  state.orders.push(rec);
  const inv = { ...invoiceFromOrder(rec, 1, { customer: customerOf(rec.customerId) || rec.customer, settings: state.settings }), id: 'demo-inv1', workshopId: wid() };
  inv.currency = inv.currency || moneyCurrency().code;
  await db.put('invoices', inv);
  state.invoices.push(inv);
  rec.invoiceId = inv.id;
  await db.put('orders', rec);
  state.counters.invoice = 1;
  const w1 = { id: 'demo-w1', name: 'أسطى محمد', phone: '01001112223', wageType: 'daily', rate: 300, active: true, workshopId: wid() };
  const w2 = { id: 'demo-w2', name: 'أسطى سيد', phone: '01115556667', wageType: 'piece', rate: 50, active: true, workshopId: wid() };
  for (const w of [w1, w2]) { await db.put('workers', w); state.workers.push(w); }
  const today = todayISO();
  const m = today.slice(0, 7);
  const att = [];
  for (let d = 1; d <= 12; d++) {
    const date = `${m}-${String(d).padStart(2, '0')}`;
    att.push({ id: `${wid()}-${date}-demo-w1`, workshopId: wid(), date, workerId: 'demo-w1', status: d % 7 === 0 ? 'absent' : d === 5 ? 'half' : 'present', hours: null, orderId: d <= 6 ? 'demo-o1' : null });
  }
  for (const r of att) { await db.put('attendance', r); state.attendance.push(r); }
  const ex = { id: 'demo-e1', workshopId: wid(), date: `${m}-01`, typeKey: 'rent', typeName: 'إيجار', amount: 5000, note: 'إيجار الورشة', recurring: true };
  ex.currency = ex.currency || moneyCurrency().code;
  await db.put('expenses', ex); state.expenses.push(ex);
}

// بوابة التخزين: لو التطبيق مش قادر يحفظ، بنقوله قبل ما يدخل أي بيانات — مش تحذير صغير فوق.
function storageGate() {
  const info = db.persistenceInfo();
  const isFile = location.protocol === 'file:';
  const why = isFile
    ? 'التطبيق مفتوح كملف من الجهاز، والوضع ده مايسمحش بالحفظ. لازم يتفتح من لينك https.'
    : info.reason === 'no indexeddb'
      ? 'المتصفح ده قديم ومابيدعمش التخزين اللي التطبيق بيحتاجه.'
      : 'المتصفح رافض يحفظ البيانات — غالبًا وضع تصفح خفي، أو التخزين مقفول من إعدادات الموقع.';
  const gate = document.createElement('div');
  gate.id = 'gate';
  gate.innerHTML = `
    <div class="gate-card">
      <div class="gate-icon">!</div>
      <h2>الشغل مش هيتحفظ</h2>
      <p>${esc(why)}</p>
      <p class="gate-strong">أي عميل أو أمر شغل هتدخله دلوقتي هيضيع لما تقفل التطبيق.</p>
      <p class="gate-hint">الحل: افتح التطبيق من اللينك اللي بدأ بـ https، وفي متصفح عادي (مش وضع خفي)، وبعدين ثبّته على الشاشة الرئيسية.</p>
      <button class="btn" id="gateOk">أكمل من غير حفظ</button>
    </div>`;
  document.body.appendChild(gate);
  document.getElementById('gateOk').onclick = () => {
    gate.remove();
    const bar = document.createElement('div');
    bar.id = 'warnbar';
    bar.textContent = 'مش بيحفظ — الشغل هيضيع لما تقفل التطبيق';
    document.body.appendChild(bar);
  };
}

/**
 * مساحة التخزين خلصت أو التخزين مقفول: الشغل مش اتحفظ.
 * ده أخطر خطأ في البرنامج — لازم يبان شريط ثابت على الشاشة، مش توست بيختفي.
 */
function storageErrorBar(err) {
  const quota = !!err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err.message || '')));
  let bar = document.getElementById('storageBar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'storageBar';
    bar.setAttribute('role', 'alert');
    bar.style.cssText = 'position:fixed;inset-inline:0;bottom:calc(var(--tab-h) + env(safe-area-inset-bottom) + 1px);z-index:200;background:#8a1f1f;color:#fff;padding:10px 12px;font-size:13px;display:flex;gap:8px;align-items:center;justify-content:space-between;box-shadow:0 -2px 10px rgba(0,0,0,.3)';
    const txt = document.createElement('span');
    txt.id = 'storageBarText';
    const btn = document.createElement('button');
    btn.textContent = 'نسخة احتياطية';
    btn.style.cssText = 'border:0;border-radius:8px;padding:7px 10px;font-weight:700;background:#fff;color:#8a1f1f';
    btn.onclick = () => { location.hash = '#/settings'; };
    const close = document.createElement('button');
    close.textContent = '✕';
    close.setAttribute('aria-label', 'إخفاء');
    close.style.cssText = 'border:0;background:transparent;color:#fff;font-size:16px';
    close.onclick = () => bar.remove();
    bar.append(txt, btn, close);
    document.body.appendChild(bar);
    // الشريط ثابت فوق شريط التنقل — لازم نزحّ المحتوى عشان ما يغطّيش الزرار الأساسي
    const pad = bar.getBoundingClientRect().height || 52;
    document.body.style.paddingBottom = `calc(var(--tab-h) + env(safe-area-inset-bottom) + ${Math.ceil(pad)}px)`;
    // نزحّ المحتوى فورًا: الزرار الأساسي ما يفضلش تحت الشريط لحد ما المستخدم يعمل سكرول
    try { window.scrollBy(0, Math.ceil(pad)); } catch (e) { void e; }
    close.addEventListener('click', () => { document.body.style.paddingBottom = ''; });
  }
  const t2 = document.getElementById('storageBarText');
  if (t2) t2.textContent = quota
    ? 'المساحة خلصت — آخر حاجة اتحاولت مش اتحفظت. نزّل نسخة احتياطية وامسح صور قديمة.'
    : 'التخزين مش شغال — الشغل مش بيتحفظ. نزّل نسخة احتياطية فورًا.';
}

async function askPersistentStorage() {
  try {
    if (navigator.storage && navigator.storage.persist && navigator.storage.persisted) {
      if (!(await navigator.storage.persisted())) await navigator.storage.persist();
    }
  } catch (e) { void e; }
}

// مكان الإعلان: بيظهر بس لما يكون فيه نت، وبيختفي (ومساحته ترجع) لما النت يقطع.
// مفيش أي شبكة إعلانات متوصّلة — الشريط محجوز ونصّه ثابت، ومش بيحمّل أي حاجة تقدر تعلّق الشاشة.
function syncAdSlot() {
  // مكان الإعلان اتشال بقرار صاحب البرنامج (١٨ ديسمبر): مفيش شبكة إعلانات ولا شريط فاضي.
  const slot = document.getElementById('adSlot');
  if (slot) slot.remove();
  document.body.classList.remove('has-ad');
}

function netDot() {
  const d = $('#net');
  const on = navigator.onLine;
  d.classList.toggle('off', !on);
  d.title = on ? 'متصل' : 'من غير نت — كل حاجة شغالة';
  // النقطة لوحدها مش مفهومة: بنكتب «أوفلاين» جنبها، والشغل محفوظ على الجهاز
  let label = d.nextElementSibling;
  if (!label || label.id !== 'netLabel') {
    label = document.createElement('span');
    label.id = 'netLabel';
    label.className = 'netlabel';
    d.insertAdjacentElement('afterend', label);
  }
  label.textContent = on ? '' : t('net.offline');
  window.addEventListener('online', netDot);
  window.addEventListener('offline', netDot);
}

function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js').catch(() => {});
  // لما نسخة جديدة تمسك الصفحة، بنعمل تحديث واحد عشان مينا مايفضلش على كاش قديم
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return;
    reloaded = true;
    location.reload();
  });
}

function setHeader(title, back) {
  $('#title').textContent = title;
  const b = $('#back');
  b.hidden = !back;
  b.onclick = back ? () => { location.hash = back; } : null;
  document.querySelectorAll('#tabs a').forEach((a) => {
    const tab = a.dataset.tab;
    const h = location.hash || '#/';
    a.classList.toggle('on',
      (tab === 'home' && (h === '#/' || h === '#')) ||
      (tab === 'orders' && /#\/(order|sheet|invoice)/.test(h)) ||
      (tab === 'settings' && /#\/settings/.test(h)) ||
      h === `#/${tab}`);
  });
}

const routes = [
  [/^\/$/, () => viewHome()],
  [/^\/subscribe$/, () => viewSubscribe()],
  [/^\/sheets$/, () => viewSheets()],
  [/^\/settings\/kitchen$/, () => viewKitchenSettings()],
  [/^\/unit$/, () => viewUnitEntry()],
  [/^\/unit\/templates$/, () => viewUnitTemplates()],
  [/^\/angles$/, () => viewAngles()],
  [/^\/shutter$/, () => viewShutter()],
  [/^\/shading$/, () => viewShading()],
  [/^\/heights$/, () => viewHeights()],
  [/^\/kings$/, () => viewKings()],
  [/^\/store$/, () => viewStore()],
  [/^\/store\/admin$/, () => viewStoreAdmin()],
  [/^\/customer\/([^/]+)\/location$/, (m) => viewCustomerLocation(m[1])],
  [/^\/collections$/, () => viewCollections()],
  [/^\/aging$/, () => viewAging()],
  [/^\/dashboard$/, () => viewDashboard()],
  [/^\/arcs$/, () => viewArcs()],
  [/^\/waste$/, () => viewWaste()],
  [/^\/order\/([^/]+)\/print\/([^/]+)$/, (m) => viewPrintDoc(m[1], m[2])],
  [/^\/production$/, () => viewProduction()],
  [/^\/bench$/, () => viewBench()],
  [/^\/remakes$/, () => viewRemakes()],
  [/^\/reps$/, () => viewReps()],
  [/^\/settings\/glass-catalogue$/, () => viewGlassCatalogue()],
  [/^\/settings\/accessory-catalogue$/, () => viewAccessoryCatalogue()],
  [/^\/installs$/, () => viewInstalls()],
  [/^\/painting$/, () => viewPainting()],
  [/^\/glass$/, () => viewGlassOrder()],
  [/^\/suppliers$/, () => viewSuppliers()],
  [/^\/supplier\/new$/, () => viewSupplierNew()],
  [/^\/supplier\/([^/]+)$/, (m) => viewSupplier(m[1])],
  [/^\/invoices$/, () => viewInvoices()],
  [/^\/gallery$/, () => viewGallery()],
  [/^\/prices$/, () => viewPrices()],
  [/^\/accessories$/, () => viewAccessories()],
  [/^\/rooms$/, () => viewRooms()],
  [/^\/design-3d$/, () => viewQuick3D()],
  [/^\/designs$/, () => viewDesigns()],
  [/^\/design\/([^/]+)\/3d$/, (m) => viewDesign3D(m[1])],
  [/^\/design\/([^/]+)\/compare$/, (m) => viewDesignCompare(m[1])],
  [/^\/design\/([^/]+)\/quote$/, (m) => viewQuote('design:' + m[1])],
  [/^\/design\/([^/]+)\/print\/quote$/, (m) => viewPrintDoc('design:' + m[1], 'quote')],
  [/^\/design\/([^/]+)$/, (m) => viewDesignRecord(m[1])],
  [/^\/room\/([^/]+)$/, (m) => viewRoomPlan(m[1])],
  [/^\/kitchen-simple$/, () => viewKitchenSimple()],
  [/^\/kitchen-quick$/, () => viewQuickKitchen()],
  [/^\/settings\/consumables$/, () => viewConsumables()],
  [/^\/orders$/, () => viewOrders()],
  [/^\/order\/new$/, () => viewEditor()],
  [/^\/order\/([^/]+)\/edit$/, (m) => viewEditor(m[1])],
  [/^\/order\/([^/]+)\/cut$/, (m) => viewCut(m[1])],
  [/^\/order\/([^/]+)\/labels$/, (m) => viewOrderLabels(m[1])],
  [/^\/order\/([^/]+)\/guide(?:\/([a-z]+))?$/, (m) => viewStageGuide(m[1], m[2] || 'cut')],
  [/^\/order\/([^/]+)\/quote$/, (m) => viewQuote(m[1])],
  [/^\/order\/([^/]+)\/alternatives$/, (m) => viewAlternatives(m[1])],
  [/^\/order\/([^/]+)\/field$/, (m) => viewOrderField(m[1])],
  [/^\/order\/([^/]+)\/divisions$/, (m) => viewOrderDivisions(m[1])],
  [/^\/order\/([^/]+)\/instalments$/, (m) => viewOrderInstalments(m[1])],
  [/^\/order\/([^/]+)\/materials$/, (m) => viewMaterialsReport(m[1])],
  [/^\/order\/([^/]+)\/design\/wizard$/, (m) => viewDesignWizard(m[1])],
  [/^\/order\/([^/]+)\/design\/guide$/, (m) => viewDesign(m[1], true)],
  [/^\/order\/([^/]+)\/design$/, (m) => viewDesign(m[1])],
  [/^\/settings\/profiles$/, () => viewProfiles()],
  [/^\/settings\/profile-setup$/, () => viewProfileSetup()],
  [/^\/settings\/deduction-compare\/setup$/, () => viewDeductionCompare(true)],
  [/^\/settings\/deduction-compare(?:\?.*)?$/, () => viewDeductionCompare()],
  [/^\/settings\/catalog$/, () => viewCatalog()],
  [/^\/settings\/costs$/, () => viewCosts()],
  [/^\/settings\/tax$/, () => viewTaxSettings()],
  [/^\/settings\/sync$/, () => viewSyncSettings()],
  [/^\/settings\/marble$/, () => viewMarbleSettings()],
  [/^\/settings\/profile\/([^/]+)$/, (m) => viewProfileEdit(m[1])],
  [/^\/order\/([^/]+)\/agreement$/, (m) => viewAgreement(m[1])],
  [/^\/order\/([^/]+)\/warranty$/, (m) => viewWarranty(m[1])],
  [/^\/order\/([^/]+)$/, (m) => viewOrder(m[1])],
  [/^\/sheet\/([^/]+)$/, (m) => viewSheet(m[1])],
  [/^\/invoice\/draft\/([^/]+)$/, (m) => viewInvoiceDraft(m[1])],
  [/^\/invoice\/([^/]+)$/, (m) => viewInvoice(m[1])],
  [/^\/customers$/, () => viewCustomers()],
  [/^\/customer\/([^/]+)\/statement$/, (m) => viewCustomerStatement(m[1])],
  [/^\/customer\/new$/, () => viewCustomerNew()],
  [/^\/customer\/([^/]+)$/, (m) => viewCustomer(m[1])],
  [/^\/settings$/, () => viewSettings()],
  [/^\/settings\/users$/, () => viewUsers()],
  [/^\/settings\/danger$/, () => viewDanger()],
  [/^\/settings\/import$/, () => viewImport()],
  [/^\/settings\/types$/, () => viewTypes()],
  [/^\/settings\/type\/([^/]+)\/([^/]+)$/, (m) => viewTypeEdit(m[1], m[2])],
  [/^\/settings\/materials$/, () => viewMaterials()],
  [/^\/settings\/material\/([^/]+)$/, (m) => viewMaterialEdit(m[1])],
  [/^\/stock$/, () => viewStock()],
  [/^\/accessory\/([^/]+)$/, (m) => viewAccessory(m[1])],
  [/^\/reservations$/, () => viewReservations()],
  [/^\/colors$/, () => viewColours()],
  [/^\/requests$/, () => viewRequests()],
  [/^\/pipeline$/, () => viewPipeline()],
  [/^\/request\/new$/, () => viewRequestNew()],
  [/^\/request\/([^/]+)$/, (m) => viewRequest(m[1])],
  [/^\/reports$/, () => viewReports()],
  [/^\/export$/, () => viewExport()],
  [/^\/help$/, () => viewHelp()],
  [/^\/treasury$/, () => viewTreasury()],
  [/^\/purchases$/, () => viewPurchases()],
  [/^\/purchase\/new$/, () => viewPurchaseNew()],
  [/^\/purchase\/([^/]+)$/, (m) => viewPurchase(m[1])],
  [/^\/return\/sale\/([^/]+)$/, (m) => viewSaleReturn(m[1])],
  [/^\/return\/purchase\/([^/]+)$/, (m) => viewPurchaseReturn(m[1])],
  [/^\/order\/([^/]+)\/buy$/, (m) => viewBuy(m[1])],
  [/^\/shop$/, () => viewShop()],
  [/^\/workshops$/, () => viewWorkshops()],
  [/^\/maintenance$/, () => viewMaintenance()],
  [/^\/maintenance\/([^/]+)$/, (m) => viewMaintenanceItem(m[1])],
  [/^\/payroll$/, () => viewPayroll()],
  [/^\/workers$/, () => viewWorkers()],
  [/^\/worker\/new$/, () => viewWorkerNew()],
  [/^\/worker\/([^/]+)$/, (m) => viewWorker(m[1])],
  [/^\/attendance$/, () => viewAttendance()],
  [/^\/expenses$/, () => viewExpenses()]
];

// المستخدم اللي فاتح البرنامج دلوقتي. الجلسة في الذاكرة بس: أي إعادة تحميل بترجّع القفل.
var session = { userId: null, role: 'owner', name: '' };

/**
 * هل الدور ده يشوف **مبالغ**؟
 * مسموح إنه يفتح الشاشة ≠ مسموح إنه يشوف الفلوس اللي جواها: الفني بيفتح أمر الشغل
 * والمقاسات والمرحلة، بس مش تكلفة ولا ربح ولا رصيد عميل ولا أجر ولا مصروف.
 * أي عنصر بيعرض مبلغ لازم يعدّي من هنا.
 */
function moneyVisible(role = session.role) {
  return role === 'owner' || canAccess(role, '/collections');
}

// صاحب الورشة مش مستخدم في القايمة: معرّفه ثابت 'owner' وبيدخل من شاشة القفل
const OWNER_ID = 'owner';
function ownerLabel() {
  const w = (state.settings && state.settings.workshop) || {};
  return String(w.name || '').trim() || 'صاحب الورشة';
}
function currentUser() {
  if (session.userId === OWNER_ID) return { id: OWNER_ID, name: ownerLabel(), role: 'owner', pinHash: null };
  return usersOf(state.settings).find((u) => u.id === session.userId) || null;
}
function isLocked() {
  return lockEnabled(state.settings) && !session.userId;
}

let renderedHash=null;
let guardDialog=null;
let readScreenDraft=null;
let saveScreenDraft=null;
let discardScreenDraft=null;
let bypassGuard=false;
let rememberedFields=new WeakMap();
const watchedFields='input:not([type=hidden]):not([type=button]):not([type=submit]):not([type=search]),textarea,select';
const departureCopy={title:'فيه كلام لسه ما اتحفظش',body:'تحفظ اللي كتبته، ولا تسيب الشاشة من غير حفظ؟',save:'احفظ وارجع',stay:'ارجع للشاشة عشان تحفظ',leave:'سيب من غير حفظ',cancel:'كمّل هنا',failure:'الحفظ ماكملش. اللي كتبته لسه هنا.'};
function fieldStamp(el){
  if(el.matches('[type=file]'))return JSON.stringify([...el.files].map(f=>[f.name,f.size,f.lastModified]));
  if(el.matches('[type=radio],[type=checkbox]'))return el.checked;
  return el.value;
}
function baselines(root){
  for(const el of root.querySelectorAll(watchedFields))if(!rememberedFields.has(el))rememberedFields.set(el,fieldStamp(el));
}
function fieldsDirty(){
  return [...document.querySelectorAll(`#view ${watchedFields.split(',').join(',#view ')}, .sheet input, .sheet textarea, .sheet select`)].some(el=>{
    if(!rememberedFields.has(el)||el.disabled||el.readOnly||el.closest('[data-no-draft]'))return false;
    return rememberedFields.get(el)!==fieldStamp(el);
  });
}
function dirtyScreen(){return !!readScreenDraft?.() || fieldsDirty();}
function registerScreenDraft({dirty,save,discard}){readScreenDraft=dirty;saveScreenDraft=save;discardScreenDraft=discard;}
function installUnsavedGuard(){
  const seen=new MutationObserver(records=>{
    for(const r of records)for(const node of r.addedNodes){
      if(node.nodeType!==1)continue;
      if(node.matches(watchedFields)&&!rememberedFields.has(node))rememberedFields.set(node,fieldStamp(node));
      if(node.childElementCount)baselines(node);
    }
  });
  seen.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('beforeunload',e=>{if(dirtyScreen()){e.preventDefault();e.returnValue='';}});
  baselines(view());
}
function permitLeaving(){
  readScreenDraft=null;saveScreenDraft=null;discardScreenDraft=null;
  rememberedFields=new WeakMap();bypassGuard=true;
}
function askBeforeNavigation(target){
  if(guardDialog)return;
  const doc=document.createElement('dialog');guardDialog=doc;
  doc.id='unsavedAsk';doc.className='card no-print';
  doc.innerHTML=`<h2>${departureCopy.title}</h2><p>${departureCopy.body}</p><p id="unsavedError" role="status"></p>
    <button class="btn primary block" id="unsavedSave">${saveScreenDraft?departureCopy.save:departureCopy.stay}</button>
    <button class="btn block" id="unsavedStay">${departureCopy.cancel}</button><button class="btn danger block" id="unsavedLeave">${departureCopy.leave}</button>`;
  document.body.append(doc);
  doc.addEventListener('close',()=>{guardDialog=null;doc.remove();},{once:true});
  $('#unsavedStay',doc).onclick=()=>doc.close();
  const go=()=>{permitLeaving();doc.close();location.hash=target;};
  $('#unsavedLeave',doc).onclick=()=>{discardScreenDraft?.();go();};
  $('#unsavedSave',doc).onclick=async()=>{
    if(!saveScreenDraft){doc.close();return;}
    const save=saveScreenDraft,btn=$('#unsavedSave',doc);btn.disabled=true;
    try {if(await save()){go();return;}}catch{}
    if(doc.open)$('#unsavedError',doc).textContent=departureCopy.failure;
    btn.disabled=false;
  };
  doc.showModal();
}

function route() {
  const target=location.hash;
  if(renderedHash!==null && target!==renderedHash && !bypassGuard && !isLocked() && dirtyScreen()) {
    history.replaceState(history.state,'',renderedHash);
    askBeforeNavigation(target);return;
  }
  bypassGuard=false;renderedHash=target;
  readScreenDraft=saveScreenDraft=discardScreenDraft=null;rememberedFields=new WeakMap();
  // أي شيت مفتوح بيتشال مع تغيير الشاشة — عشان ما يفضلش شايل الشاشة
  document.querySelectorAll('.sheet').forEach((el) => el.remove());
  $('#askWorkshop')?.close();
  $('#secureBackupDialog')?.close();
  if (disposeDesign) {disposeDesign();disposeDesign=null;}
  if (assistantInvoiceDraft && location.hash!==`#/invoice/draft/${encodeURIComponent(assistantInvoiceDraft.invoice.orderId)}`) assistantInvoiceDraft=null;
  refreshEditor = null;
  const path = location.hash.replace(/^#/, '') || '/orders';
  // الفني أول دخول كان بيقع على «تجهيز قطاع الورشة» (مسار مش من صلاحياته) → الرئيسية
  if (!isLocked() && path.startsWith('/settings/profile-setup') && !canAccess(session.role, '/settings/profile-setup')) {
    permitLeaving(); location.replace('#/'); return;
  }
  if(path==='/'&&!isLocked()&&state.settings.profileChoicesConfirmed!==true&&state.settings.profileSetupDismissed!==true&&canAccess(session.role,'/settings/profile-setup')){
    if(!session.profileSetupSeen?.has(wid())){session.profileSetupSeen ||= new Set();session.profileSetupSeen.add(wid());permitLeaving();location.replace('#/settings/profile-setup');return;}
  }
  // نصوص الواجهة بالإنجليزي: بعد كل رسم، وبمراقبة إعادة الرسم
  try {
    const host = document.getElementById('view');
    translateUi(host, getLang());
    if (!window.__uiWatch) window.__uiWatch = watchUi(host, getLang);
  } catch (e) { /* مش حرج */ }
  $('#globalAsst').hidden = isLocked() || !canAccess(session.role, path);
  if (isLocked()) { window.scrollTo(0, 0); return viewLock(); }
  if (!canAccess(session.role, path)) { window.scrollTo(0, 0); return viewDenied(path); }
  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) {
      window.scrollTo(0, 0);
      const result = fn(m);
      baselines(view());
      // الوضع الإنجليزي: النصوص اللي مكتوبة بالإيد جوه الشاشة بتترجم بعد الرسم
      try { translateDom(view(), getLang()); } catch (err) { void err; }
      return result;
    }
  }
  location.hash = '#/orders';
}

// ===== البحث في القوايم: مستمع واحد على المستند =====
// الشاشة بتترسم أكتر من مرة (هيكل تحميل وبعدين المحتوى)، فأي مستمع بيتربط بالحقل جوه رندر
// بيضيع مع الرندر اللي بعده — والنتيجة إن الكتابة كانت بتاكل حروف والقايمة ما تتفلترش.
// الحل: مستمع واحد على المستند بيتعامل مع الحقل وقت الحدث، مش وقت الرسم.
let listSearchBound = false;
function bindListSearch() {
  if (listSearchBound) return;
  listSearchBound = true;
  document.addEventListener('input', (e) => {
    const el = e.target;
    const id = el && el.id;
    if (id === 'custSearch') {
      state.custQuery = el.value;
      const box = document.querySelector('#custList');
      if (box) box.innerHTML = customersListHTML(el.value);
    } else if (id === 'ordSearch') {
      state.orderQuery = el.value;
      const box = document.querySelector('#ordList');
      if (box) box.innerHTML = ordersListHTML(el.value);
    }
  }, true);
}

const digitsOf = (v) => String(v || '').replace(/\D/g, '');

/** صفوف قايمة الأوامر بعد الفلتر والبحث. */
function ordersListRows(query, filter = state.orderFilter || 'all') {
  const q = String(query || '').trim();
  return ordersSummary(state.orders).filter((r) => {
    if (filter !== 'all' && filter !== 'late') {
      const o = state.orders.find((x) => x.id === r.id);
      if (!o || stageOf(o) !== filter) return false;
    } else if (filter === 'late' && deliveryState(r).key !== 'late') return false;
    if (!q) return true;
    const o = state.orders.find((x) => x.id === r.id) || {};
    const phone = (o.customer && o.customer.phone) || '';
    return String(r.customerName || '').includes(q)
      || String(r.id).toLowerCase().includes(q.toLowerCase())
      || (phone && (String(phone).includes(q) || (digitsOf(q).length >= 3 && digitsOf(phone).includes(digitsOf(q)))));
  });
}

/** HTML قايمة الأوامر — بيتستخدم في الرسم وفي البحث (نفس الكود، مش نسختين). */
function ordersListHTML(query) {
  const rows = ordersListRows(query);
  if (!rows.length) return `<div class="empty">${t('ord.empty')}</div>`;
  return rows.map((r) => {
    const o = state.orders.find((x) => x.id === r.id);
    const inv = state.invoices.find((i) => i.orderId === r.id);
    const w = warrantyState(o || {}, state.settings);
    const ds = deliveryState(r);
    return `<a class="item" href="#/order/${esc(r.id)}">
          <div class="grow">
            <div class="name">${esc(r.customerName)}</div>
            <div class="sub"><bdi dir="ltr">#${esc(String(r.id).split('-').pop())}</bdi> · ${esc(arDate(r.date))} · ${t('ord.units', { n: r.units })} · ${r.areaM2} ${t('common.m2')} ${inv ? t('ord.invoice', { n: inv.number }) : ''} · ${statusName(o && o.status)}${w.state === 'soon' ? t('ord.warrantySoon') : (w.state === 'expired' ? t('ord.warrantyExpired') : '')}</div>
          </div>
          <div class="amt">${moneyVisible() ? egp(r.total) : ''}${ds.key === 'late' ? `<div class="badge warn" style="margin-top:4px">${esc(ds.label)}</div>` : ds.key === 'soon' ? `<div class="badge" style="margin-top:4px">${esc(ds.label)}</div>` : ''}</div>
        </a>`;
  }).join('');
}

/** HTML قايمة العملاء بعد البحث (اسم أو تليفون). */
function customersListHTML(query) {
  const q = String(query || '').trim();
  const rows = [...(state.customers || [])]
    .filter((c) => !q || String(c.name || '').includes(q)
      || [c.phone, c.phone2, c.whatsapp].some((p) => p && (String(p).includes(q) || digitsOf(p).includes(digitsOf(q)))))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')) || String(a.name || '').localeCompare(String(b.name || ''), 'ar'));
  if (!rows.length) return `<div class="empty">${q ? t('cust.emptySearch') : t('cust.empty')}</div>`;
  const docs = billingDocs();
  return rows.map((c) => {
    const acc = customerAccount(c.id, state.orders || [], docs.invoices, c.openingBalance, docs.payments);
    const accNet = customerNet(c);
    return `<a class="item" href="#/customer/${esc(c.id)}">
          <div class="grow">
            <div class="name">${esc(c.name)}</div>
            <div class="sub">${esc(c.phone || t('cust.noPhone'))} · ${t('cust.orders', { n: acc.orders.length })}${moneyVisible() && accNet.outstanding ? t('cust.owed', { amt: egp(accNet.outstanding) }) : ''}</div>
          </div>
        </a>`;
  }).join('');
}

// ===== قايمة الأوامر =====
function viewOrders() {
  setHeader(t('ord.title'), null);
  const filter = state.orderFilter || 'all';
  const q = String(state.orderQuery || '').trim();
  view().innerHTML = `
    <div class="card">
      <div class="row">
        <a class="btn primary" href="#/order/new">${t('ord.new')}</a>
        <a class="btn" href="#/customers">${t('nav.customers')}</a>
      </div>
      <input id="ordSearch" type="search" placeholder="${t('ord.search')}" value="${esc(q)}" style="margin-top:10px">
      <div class="tabs" style="margin:10px 0 0">
        <button class="btn" data-filter="all" aria-pressed="${filter === 'all'}">${t('ord.all')}</button>
        <button class="btn" data-filter="late" aria-pressed="${filter === 'late'}">${t('ord.late')}</button>
        ${ORDER_STATUS.map((s) => `<button class="btn" data-filter="${s.key}" aria-pressed="${filter === s.key}">${s.name}</button>`).join('')}
      </div>
    </div>
    <div class="list" id="ordList">
      ${ordersListHTML(q)}
    </div>`;
  view().querySelectorAll('[data-filter]').forEach((b) => {
    b.onclick = () => { state.orderFilter = b.dataset.filter; viewOrders(); };
  });
  bindListSearch();
}


// ===== العملاء =====
function viewCustomers() {
  setHeader(t('nav.customers'), null);
  const q = (state.custQuery || '').trim();
  view().innerHTML = `
    <div class="card">
      <input id="custSearch" placeholder="${t('cust.search')}" value="${esc(q)}" style="margin-bottom:8px">
      <a class="btn primary block" href="#/customer/new">${t('cust.new')}</a>
    </div>
    <div class="list" id="custList">
      ${customersListHTML(q)}
    </div>`;
  bindListSearch();
}

function viewCustomerNew() {
  setHeader('عميل جديد', '#/customers');
  view().innerHTML = `
    <form id="f">
      <div class="card">
        <h2>البيانات</h2>
        <div class="field"><label>الاسم *</label><input name="name" required autocomplete="name"></div>
        <div class="row">
          <div><label>موبايل</label><input name="phone" inputmode="tel" autocomplete="tel"></div>
          <div><label>أرضي</label><input name="phone2" inputmode="tel"></div>
        </div>
        <div class="field" style="margin-top:8px"><label>واتساب (لو مختلف)</label><input name="whatsapp" inputmode="tel"></div>
        <div class="field"><label>العنوان الأساسي</label><input name="address" autocomplete="street-address"></div>
        <div class="field"><label>عنوان تاني للتركيب (اختياري)</label><input name="address2"></div>
      </div>
      <div class="card">
        <h2>لو عميل شركة (اختياري)</h2>
        <div class="row">
          <div><label>الرقم الضريبي</label><input name="taxId"></div>
          <div><label>السجل التجاري</label><input name="crn"></div>
        </div>
        <label class="row" style="align-items:center;gap:6px;margin-top:10px"><input type="checkbox" name="taxRegistered"> ${t('tax.registered')}</label>
        <div class="muted" style="font-size:12px">${t('tax.newNote')}</div>
      </div>
      <div class="card">
        <h2>الحساب</h2>
        <div class="field"><label>طريقة الاتفاق</label><select name="terms">
          <option value="cash">كاش</option><option value="credit">آجل</option></select></div>
        <div class="field"><label>حد الائتمان (اختياري)</label><input name="creditLimit" type="text" inputmode="decimal"></div>
        <div class="field"><label>رصيد افتتاحي (لو جاي من برنامج قديم)</label><input name="openingBalance" type="text" inputmode="decimal"></div>
        <div class="field"><label>ملاحظات</label><input name="notes"></div>
      </div>
      <p class="note" id="err" hidden></p>
      <button class="btn primary block" type="submit">حفظ العميل</button>
    </form>`;
  const customerForm=$('#f');
  const saveCustomer=async(leave=false)=>{
    if(!customerForm.reportValidity())return false;
    const f=new FormData(customerForm);
    const v = validateCustomer({
      name: f.get('name'), phone: f.get('phone'), phone2: f.get('phone2'), whatsapp: f.get('whatsapp'),
      address: f.get('address'), addresses: [f.get('address'), f.get('address2')].filter((a) => a && String(a).trim()),
      taxId: f.get('taxId'), crn: f.get('crn'), taxRegistered: f.get('taxRegistered') === 'on', terms: f.get('terms'),
      creditLimit: f.get('creditLimit'), openingBalance: f.get('openingBalance'), notes: f.get('notes')
    });
    const err = $('#err');
    if (!v.ok) { err.hidden = false; err.textContent = v.errors.join(' — '); return false; }
    // عميل له رقم ضريبي وعلامة «مسجل ضريبيًا» مش متعلّمة = الضريبة هتتحسب صفر. تحذير، مش تغيير حساب.
    if (String(v.value.taxId || '').trim() && v.value.taxRegistered !== true) {
      if (!await confirmSheet(t('tax.numberNoFlagAsk', { name: v.value.name || '' }), { okText: t('tax.continueNoTax'), cancelText: t('common.back') })) return false;
    }
    const c = { id: uid('c'), ...v.value, workshopId: wid(), createdAt: new Date().toISOString() };
    await db.put('customers', c);
    state.customers.push(c);
    if (state.draft) { state.draft.customerId = c.id; state.draft.customer = { name: c.name, phone: c.phone, address: c.address }; }
    toast('تم حفظ العميل');
    if(!leave){permitLeaving();location.hash=state.draft?'#/order/new':`#/customer/${c.id}`;}
    return true;
  };
  customerForm.addEventListener('submit',e=>{e.preventDefault();saveCustomer().catch(()=>toast(departureCopy.failure));});
  registerScreenDraft({save:()=>saveCustomer(true)});
}

// ===== أمر شغل جديد / تعديل =====
function draftFromOrder(o) {
  return {
    id: o.id, date: o.date, material:o.material || 'aluminium', customerId: o.customerId, customer: { ...o.customer },
    units: o.units.map((u) => ({ ...u })), extras: (o.extras || []).map((e) => ({ ...e })),
    pricePerM2: o.pricePerM2 == null ? '' : o.pricePerM2, priceByType: { ...(o.priceByType || {}) },
    deposit: o.deposit == null ? '' : o.deposit, note: o.note || '',
    discountType: (o.discount && o.discount.type) || 'amount',
    discountValue: (o.discount && o.discount.value) || '',
    deliveryDate: o.deliveryDate || '', deliveryTime: o.deliveryTime || '',
    // نوع الرخامة بييجي من تصميم الغرفة — من غيره الرخامة بتطلع «السعر مش متسجل»
    marble: (o.design && o.design.room && o.design.room.finish && o.design.room.finish.marble) || o.marble || '',
    design: o.design || null
  };
}

function viewEditor(orderId) {
  const existing = orderId ? state.orders.find((o) => o.id === orderId) : null;
  if (existing && existing.invoiceId) { toast('الأمر اتحوّل لفاتورة — مينفعش يتعدّل'); location.hash = `#/order/${orderId}`; return; }
  const orderDraftKey=`unfinished-order:${wid()}:${orderId||'new'}`;
  editorDraftKey = orderDraftKey;
  const draft = (state.unfinishedOrders?.[orderDraftKey] && structuredClone(state.unfinishedOrders[orderDraftKey])) || (existing ? draftFromOrder(existing) : (state.draft && !state.draft.id ? state.draft : emptyDraft(state.customers[0] || null)));
  // إعدادات الخامة المختارة: قطاعاتها وأنواع شغلها. الألوميتال هو الأساس لو مفيش اختيار.
  const MS = () => settingsForMaterial(state.settings, draft.material || 'aluminium');
  const configured=state.settings.profileChoicesConfirmed===true;
  // ورشة جديدة: بنمشي بسلسلة البداية من الإعدادات، والوسم «تقديري» بيقول إنها لسه مش متأكدة.
  // مفيش شاشة تقف، ومفيش رقم بيتقدم كأنه مؤكد. (قرار ٣:١٧ ص)
  if (!existing && !draft.units.length) draft.units.push(defaultUnit(MS()));
  if(!existing&&configured)for(const unit of draft.units)if(!unit.profileSystem)unit.profileSystem=defaultUnit(MS(),unit.system).profileSystem;
  state.draft = draft;

  setHeader(existing ? 'تعديل أمر شغل' : 'أمر شغل جديد', existing ? `#/order/${existing.id}` : '#/orders');
  view().innerHTML = `
    <div class="card" id="stepsCard"></div>
    ${!configured&&!existing?`<div id="missingProfileSetup" class="card" data-step-card="system" style="border-color:#b06a00;background:#fff8ec"><h2 style="color:#8a4b00">${t('ded.unset')}</h2><p class="note" style="margin:0 0 8px">${esc(profileEstimateTag(state.settings) || '')}</p><p>${t('ded.noCut')}</p><a class="btn primary block" href="#/settings/profile-setup">${t('ded.choose')}</a></div>`:''}
    <div class="card" data-step-card="system">
      <div class="field">
        <label>الخامة</label>
        <select id="materialSel">
          ${materialList(state.settings).map((m) => `<option value="${esc(m.key)}" ${m.key === (draft.material || 'aluminium') ? 'selected' : ''}>${esc(m.name)}${m.estimated ? ' (تقديري)' : ''}</option>`).join('')}
        </select>
        <p class="note">الأمر بيتحسب بخامة واحدة. تغيير الخامة بيصفّر وحدات الأمر.</p>
      </div>
    </div>
    <div class="card" data-step-card="all">
      <div class="field">
        <label>العميل</label>
        <select data-draft="customerId">
          <option value="">— اختار عميل —</option>
          ${state.customers.map((c) => `<option value="${esc(c.id)}" ${c.id === draft.customerId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
        </select>
      </div>
      <div class="row">
        <a class="btn" href="#/customer/new">+ عميل جديد</a>
        ${dmyField('dmydate0', esc(draft.date), { target: '#dmydate0' })}<input id="dmydate0" type="hidden" data-draft="date" value="${esc(draft.date)}">
      </div>
    </div>
    <div class="card" id="shapeCard" data-step-card="shape">
      <h2>${t('shape.title')}</h2>
      <p class="note" style="margin:0 0 8px">${t('shape.intro')}</p>
      <div id="shapeGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px">${shapeTilesHtml()}</div>
      <p class="note" id="shapeNote" hidden></p>
    </div>
    <div id="units" data-step-card="system size finish"></div>
    <button class="btn block" data-step-card="system size finish" id="addUnit">+ إضافة وحدة</button>
    <div class="card" style="margin-top:12px" data-step-card="all">
      <h2>مصاريف إضافية</h2>
      <div id="extras"></div>
      <button class="btn block" id="addExtra" style="margin-top:8px">+ بند (نقل، تحميل، عمالة...)</button>
    </div>
    <details class="card" data-step-card="all">
      <summary>سعر المتر للأمر ده</summary>
      <div class="field" style="margin-top:8px">
        <label>سعر المتر (فاضي = سعر العميل أو النوع)</label>
        <input data-draft="pricePerM2" type="text" inputmode="decimal" value="${esc(draft.pricePerM2)}">
      </div>
      <div class="field"><label>العربون</label><input data-draft="deposit" type="text" inputmode="decimal" value="${esc(draft.deposit)}"></div>
      <div class="field"><label>${t('inv.discount')}</label>
        <div class="row" style="gap:6px">
          <input data-draft="discountValue" type="text" inputmode="decimal" value="${esc(draft.discountValue)}" style="flex:2">
          <select data-draft="discountType" style="flex:1">
            <option value="amount" ${draft.discountType === 'pct' ? '' : 'selected'}>${t('disc.amount')}</option>
            <option value="pct" ${draft.discountType === 'pct' ? 'selected' : ''}>${t('disc.pct')}</option>
          </select>
        </div>
      </div>
      <div class="field"><label>ملاحظة</label><input data-draft="note" value="${esc(draft.note)}"></div>
      <div class="row">
        <div style="flex:2"><label>ميعاد التسليم</label>${dmyField('dmydeliveryDate1', esc(draft.deliveryDate || ''), { target: '#dmydeliveryDate1' })}<input id="dmydeliveryDate1" type="hidden" data-draft="deliveryDate" value="${esc(draft.deliveryDate || '')}"></div>
        <div style="flex:1"><label>الوقت (اختياري)</label>${timeField('deliveryTime', draft.deliveryTime || '', { target: '#draftTimeHidden' })}<input type="hidden" data-draft="deliveryTime" id="draftTimeHidden" value="${esc(draft.deliveryTime || '')}"></div>
      </div>
    </details>
    <a class="btn block" data-step-card="all" id="cutBtn" href="#/order/${existing ? esc(existing.id) : 'new'}/cut" style="margin-top:8px">قايمة القص</a>
    ${existing ? `<a class="btn block" href="#/order/${esc(existing.id)}/buy" style="margin-top:8px">الشراء والقص (نواقص · أمر شراء · زجاج · خريطة)</a>` : ''}
    <div class="totalbar" data-step-card="all"><span>الإجمالي</span><b id="total">—</b></div>
    <p class="note" id="estPriceTag" style="margin:4px 2px 0;color:#8a4b00" hidden></p>
    ${profileEstimateTag(state.settings)?`<p class="note" id="estTag" style="margin:4px 2px 0;color:#8a4b00">${esc(profileEstimateTag(state.settings))}</p>`:''}
    <p class="note" id="warn" hidden></p>
    <div class="need" id="need" hidden></div>
    <button class="btn primary block" data-step-card="all" id="save">حفظ الأمر</button>
    <div style="height:12px"></div>`;

  const root = view();
  // الأشكال بتتحاكم على قطاع الورشة الافتراضي (أو قطاع أول وحدة في الأمر)
  function currentProfileForShapes() {
    const first = (draft.units || []).find((u) => u && u.profileSystem);
    return (first && first.profileSystem) || (state.settings || {}).defaultProfileSystem || '';
  }
  // كل شكل: صورة + اسم، ومقفول لو القطاع الحالي مش مسجّل النوع ده (بسبب مكتوب تحت)
  function shapeTilesHtml() {
    const profile = currentProfileForShapes();
    return SHAPES.map((sh) => {
      const r = shapeRulesFor(sh.key, profile, state.settings || {});
      const off = !r.ok;
      return `<button type="button" class="btn" data-shape="${esc(sh.key)}" ${off ? 'data-shape-off="1"' : ''}
        style="height:auto;padding:6px;display:flex;flex-direction:column;align-items:center;gap:4px;${off ? 'opacity:.45' : ''}">
        <img src="${esc(sh.image)}" alt="" width="64" height="64" style="width:64px;height:64px;display:block">
        <span style="font-size:11.5px;line-height:1.25;text-align:center">${esc(sh.name)}</span>
      </button>`;
    }).join('');
  }
  function paintShapes() {
    const grid = $('#shapeGrid', root);
    if (!grid) return;
    grid.innerHTML = shapeTilesHtml();
    const profile = currentProfileForShapes();
    const anyOn = SHAPES.some((sh) => shapeRulesFor(sh.key, profile, state.settings || {}).ok);
    const note = $('#shapeNote', root);
    if (note) {
      note.hidden = anyOn;
      note.textContent = anyOn ? '' : (profile ? t('shape.noRule') : t('shape.noProfile'));
    }
  }
  const unitsBox = $('#units', root);
  const extrasBox = $('#extras', root);
  $('#cutBtn',root).onclick=e=>{if(e.currentTarget.getAttribute('aria-disabled')==='true'){e.preventDefault();toast(t('ded.noCut'));}};

  // الأعداد اللي الجدول المطبوع فيه أرقامها — الباقي تقدير محسوب
  const documentedLeaves = (psId, type) => {
    const ps = MS().profileSystems[psId] || {};
    const set = (ps.rules || {})[type] || {};
    const keys = Object.keys(set).filter((k) => k !== 'n' && Number(k) > 0).map(Number).sort((a, b) => a - b);
    return keys.length ? keys.join(' · ') : 'مفيش';
  };

  // معادلة التخصيم للوحدة دي: نفس الأرقام اللي المحرك بيستخدمها، مكتوبة بالمليمتر ومعاها مصدرها
  const equationHtml = (u) => {
    if(!u.profileSystem)return `<p class="note">${t('ded.unset')}. ${t('ded.noCut')}</p>`;
    const ps = MS().profileSystems[u.profileSystem] || {};
    const leaves = u.leaves || 1;
    const lines = equationLines(ps, u.system, leaves);
    if (!lines.length && !MS().systems[u.system]?.leaves) return '';
    const lib = deductionFor(ps, u.system);
    const rs = ruleSetSource(ps, u.system, leaves);
    const src = rs && rs.label ? rs.label : equationSource(ps, lib);
    const sysName = ps.name || (lib && (lib.systemName || lib.name)) || '';
    const practice=['kitchen','sliding_door'].includes(u.system)||u.profileSystem==='mena_custom';
    const kind = practice?'practice':rs?.source || null;
    const chip = kind === 'practice' ? 'عرف ورش' : kind === 'workshop' ? 'مخصص للورشة'
      : kind === 'estimate' ? 'تقدير محسوب' : (kind && SOURCES[kind] ? SOURCES[kind].label : '');
    return `<div class="muted" style="font-size:12px;margin:6px 2px">
      <b>التخصيم المستخدم (${esc(String(leaves))} درفة):</b>${chip ? ` <span style="background:#eef4f3;border-radius:6px;padding:1px 6px">${esc(chip)}</span>` : ''}
      <div style="margin-top:2px">النظام: ${esc(sysName)}</div>
      ${lines.map((l) => `<div>• ${esc(l.text)}</div>`).join('')}
      <div style="margin-top:2px">المصدر: ${esc(practice&&!rs?.label?'عرف ورش — مش متسجل':src)}</div>
      ${lines.some(l=>l.missing)?`<a href="#/settings/profile/${esc(u.profileSystem)}" class="btn">${t('ded.enter')}</a>`:''}
      <div>${esc(basisNote({ basis: ps.basis || (lib && lib.basis) || 'frame', frameGrowMm: ps.frameGrowMm || (lib && lib.frameGrowMm) || 0 }))}</div>
    </div>`;
  };

  // حشو الدرفة وركوبها على القائم: أرقام المطبخ، بتتعدّل هنا وبتتسجل على نوع الشغل كله
  const fittingsHtml = (u) => {
    const ps = MS().profileSystems[u.profileSystem] || {};
    const f = fittingsOf(MS(), u.system);
    const leaves = Number(u.leaves) || 1;
    let leaf = null;
    try {
      const built = buildItem({ ...unitInput(u), leaves }, MS());
      leaf = built.leaves && built.leaves[0];
    } catch (e) { leaf = null; }
    const k = kitchenFittings(MS(), { widthCm: Number(u.widthCm), heightCm: Number(u.heightCm), leaves }, leaf, u.system);
    void ps;
    return `<div class="muted" style="font-size:12px;margin:6px 2px">
      <b>حشو الدرفة وركوبها على القائم:</b>
      <div style="margin-top:4px">الحشو ${k.panelW != null ? `= ${esc(String(k.panelW))} × ${esc(String(k.panelH))} سم` : 'مش متسجل'} · الفتحة ${k.openingW != null ? esc(String(k.openingW)) + ' سم' : 'مش متسجل'} · خلوص ${k.gapMm != null ? esc(String(k.gapMm)) + ' مم' : '—'}</div>
      <div>المصدر: ${esc(k.sourceLabel)}</div>
      ${k.missing.length ? `<div style="color:#a35">ناقص: ${k.missing.map((m) => esc(m)).join(' · ')}</div>` : ''}
      ${k.notes.length ? `<div>${k.notes.map((n) => esc(n)).join(' · ')}</div>` : ''}
      <details style="margin-top:4px"><summary>تعديل أرقام الحشو</summary>
        ${FITTING_FIELDS.map((fld) => `<div class="row" style="margin:6px 0;align-items:flex-end">
          <div style="flex:1.4"><label>${esc(fld.name)}</label></div>
          <div style="width:90px"><input data-fit="${fld.key}" type="text" inputmode="decimal" value="${f[fld.key] != null ? esc(f[fld.key]) : ''}" placeholder="—"></div>
        </div>`).join('')}
        <div class="muted" style="font-size:12px">الأرقام دي على نوع الشغل كله (كل وحدات المطبخ)، وبتتسجل مصدرها «عرف ورش».</div>
      </details>
    </div>`;
  };

  const unitCard = (u) => {
    u.enteredDeductionBasis ||= MS().profileSystems[u.profileSystem]?.basis||'frame';
    const def = MS().systems[u.system] || {};
    const sheets = def.calc === 'sheets';
    const systems = Object.entries(MS().systems).filter(([,d])=>!d.referenceOnly);
    const profile=MS().profileSystems[u.profileSystem]||{};
    const isOpening=profile.basis==='opening';
    return `<div class="unit" data-card="${esc(u.id)}">
      <div class="unit-head">
        <select data-unit="${esc(u.id)}" data-field="system">
          ${systems.map(([k, d]) => `<option value="${esc(k)}" ${k === u.system ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}
        </select>
        <button class="x" data-del="${esc(u.id)}" aria-label="مسح">✕</button>
      </div>
      <div class="row" style="margin-top:6px;align-items:center">
        <label class="btn" style="flex:1;text-align:center;font-size:13px">صورة الفتحة
          <input type="file" accept="image/*" capture="environment" data-shot="${esc(u.id)}" style="display:none">
        </label>
        <span class="muted" data-shotcount="${esc(u.id)}" style="font-size:12px"></span>
      </div>
      <div class="row" data-shots="${esc(u.id)}" style="gap:6px;flex-wrap:wrap;margin-top:6px"></div>
      <div class="row">
        <div><label>${t(isOpening?'ded.openingWidth':'ded.frameWidth')}</label><input data-unit="${esc(u.id)}" data-field="widthCm" type="text" inputmode="decimal" value="${esc(u.widthCm)}"></div>
        <div><label>${t(isOpening?'ded.openingHeight':'ded.frameHeight')}</label><input data-unit="${esc(u.id)}" data-field="heightCm" type="text" inputmode="decimal" value="${esc(u.heightCm)}"></div>
        <div><label>العدد</label><input data-unit="${esc(u.id)}" data-field="count" type="text" inputmode="decimal" inputmode="numeric" value="${esc(u.count)}"></div>
      </div>
      ${isOpening&&/^katra/.test(u.profileSystem||'')?`<div class="field"><label>${t('ded.weld')}</label><input type="text" inputmode="decimal" data-unit="${esc(u.id)}" data-field="weldAllowanceMm" value="${esc(u.weldAllowanceMm??'')}"></div>`:''}
      ${profile.rules?.[u.system]?.[u.leaves]?.glassH?.base==='H1'?`<div class="field"><label>${t('ded.h1')}</label><input type="text" inputmode="decimal" data-unit="${esc(u.id)}" data-field="deductionH1Mm" value="${esc(u.deductionH1Mm??'')}"></div>`:''}
        <div class="eq" id="eq-${esc(u.id)}">${equationHtml(u)}</div>
      <details ${u.deductionDetailsOpen?'open':''} data-deduction-details>
        <summary>القطاع والزجاج واللون${u.leaves ? ' والدرف' : ''}</summary>
        <div class="field"><label>القطاع</label>
          <select data-unit="${esc(u.id)}" data-field="profileSystem" ${!configured&&!existing&&['aluminium','pvc'].includes(draft.material||'aluminium')?'disabled':''}>
            <option value="" ${!u.profileSystem?'selected':''}>${t('ded.unset')}</option>
            ${Object.entries(MS().profileSystems).map(([k, p]) => `<option value="${esc(k)}" ${k === u.profileSystem ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
          </select>
        </div>
        ${u.system === 'kitchen' ? `<div id="fit-${esc(u.id)}">${fittingsHtml(u)}</div>` : ''}
        ${def.leaves ? `<div class="field"><label>عدد الدرف (أي عدد)</label>
          <input data-unit="${esc(u.id)}" data-field="leaves" type="text" inputmode="decimal" inputmode="numeric" min="1" max="24" value="${esc(u.leaves == null ? 1 : u.leaves)}">
          <div class="muted" style="font-size:12px">الجدول الموثق فيه ${esc(documentedLeaves(u.profileSystem, u.system))} — ${t(profile.strictDeductions?'ded.strictCount':'ded.otherCount')}</div></div>` : ''}
        <div class="field"><label>${t('unit.sashes')}</label>
          <div class="row" style="gap:6px;align-items:center">
            <input data-unit="${esc(u.id)}" data-field="sashes" type="text" inputmode="decimal" inputmode="numeric" min="1" max="8" value="${esc(u.sashes == null ? 1 : u.sashes)}" style="flex:1">
            <span class="muted" style="font-size:12px;flex:2">${t('unit.sashesNote')}</span>
          </div>
        </div>
        <div class="field"><label>${t('unit.count')}</label>
          <div class="row" style="gap:6px;align-items:center">
            <input data-unit="${esc(u.id)}" data-field="count" type="text" inputmode="decimal" inputmode="numeric" min="1" max="999" value="${esc(u.count == null ? 1 : u.count)}" style="flex:1">
            <span class="muted" style="font-size:12px;flex:2">${t('unit.countNote')}</span>
          </div>
        </div>
        ${def.leaves ? `<div class="field"><label>${t('open.title')}</label>
          <div class="row" style="gap:6px">
            ${[['right', t('open.right')], ['left', t('open.left')], ['sliding', t('open.sliding')]].map(([k, n]) => `<button type="button" class="btn ${((u.openDir || 'right') === k) ? 'primary' : ''}" data-opendir="${esc(u.id)}" data-dir="${k}" style="flex:1;height:44px">${esc(n)}</button>`).join('')}
          </div>
          <div class="muted" style="font-size:12px;margin-top:4px">${t('open.note')}</div>
        </div>` : ''}
        <div class="field"><label>الزجاج</label>
          <select data-unit="${esc(u.id)}" data-field="glass">
            ${Object.entries(MS().glass).map(([k, g]) => `<option value="${esc(k)}" ${k === u.glass ? 'selected' : ''}>${esc(g.name)}${g.thicknessMm ? ' · ' + arDigits(g.thicknessMm) + ' ' + t('glass.mm') : ''}${Number(g.pricePerM2) > 0 ? ' · ' + egp(g.pricePerM2) + ' للمتر' : ' · السعر مش متسجل'}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>اللون / الإنهاء</label>
          <div class="row" style="align-items:center;gap:8px;margin-bottom:6px">
            <div style="flex:1">
              <b data-colourlabel="${esc(u.id)}">${esc(unitColourLabel(u) || t('colour.none'))}</b>
              <div class="muted" style="font-size:12px">${u.colourRef ? esc([colourTypeLabel(u.colourRef.type), u.colourRef.noCode ? t('colour.noCode') : (t('colour.code') + ' ' + u.colourRef.code)].filter(Boolean).join(' · ')) : t('colour.legacyTag')}</div>
            </div>
            <button class="btn" type="button" data-catcolour="${esc(u.id)}" style="height:44px">${t('colour.open')}</button>
          </div>
          <select data-unit="${esc(u.id)}" data-field="color">
            ${(() => {
              // مفيش ورشة تقف عشان لسه مسجلتش ألوان: ألوان القطاع، ولو مفيش — الافتراضية
              const fins = finishOptions(MS(), u.profileSystem);
              const cur = resolveColourName(u.color || 'أبيض');
              const has = fins.some((f) => f.name === cur);
              const extra = (!has && u.colourRef) ? `<option value="${esc(cur)}" selected>${esc(unitColourLabel(u))} · السعر مش متسجل</option>` : '';
              return extra + fins.map((f) => `<option value="${esc(f.name)}" ${f.name === cur ? 'selected' : ''}>${esc(finishLabel(f))}${Number(f.pricePerM2) > 0 ? ' · ' + egp(f.pricePerM2) + ' للمتر' : ' · السعر مش متسجل'}</option>`).join('');
            })()}
          </select>
          ${(() => {
            const note = finishPriceNote(MS(), u.profileSystem, u.color || 'أبيض');
            return note ? `<p class="note" style="margin:2px 2px 0;color:#8a4b00">${esc(note)}</p>` : '';
          })()}
          <a class="note" style="display:inline-block;margin:4px 2px 0" href="${u.profileSystem ? '#/settings/profile/' + esc(u.profileSystem) : '#/settings/profile-setup'}">${t('colour.addYours')}</a>
          <div class="chips colorchips" style="margin-top:6px">
            ${finishesOf(MS(), u.profileSystem).map((f) => `<button type="button" class="chip colorchip ${f.name === (u.color || 'أبيض') ? 'on' : ''}" data-colorpick="${esc(f.name)}" data-colorunit="${esc(u.id)}">
              <span class="swatch" style="background:${esc(f.hex || '#cccccc')}">${f.photoId ? `<img data-photo="${esc(f.photoId)}" alt="">` : ''}</span>
              <span>${esc(finishLabel(f))}</span></button>`).join('')}
          </div>
        </div>
        <div class="field"><label>زاوية القص</label>
          <select data-unit="${esc(u.id)}" data-field="cutAngle">
            ${((state.settings.miter || {}).angles || []).map((a) => `<option value="${a.deg}" ${Number(u.cutAngle || ((state.settings.miter || {}).defaultAngle || 90)) === Number(a.deg) ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
          </select>
        </div>
        ${(def.accessories || []).length ? `<div class="field"><label>${t('acc.title')}</label>
          ${def.accessories.map((a) => {
            const ad = (state.settings.accessories || {})[a.key] || {};
            const defQty = a.perPanel != null ? a.perPanel : (a.qty != null ? a.qty : '');
            const cur = (u.accessoryQty || {})[a.key];
            const perLeaf = !!(u.accessoryLeaf || {})[a.key];
            const leaves = Number(u.leaves) || 1;
            return `<div class="row" style="margin-bottom:6px;align-items:center">
              <div style="flex:2"><span>${esc(ad.name || a.key)}</span><div class="muted" style="font-size:12px">${esc(ad.unit || '')}${ad.price > 0 ? ' · ' + egp(ad.price) : ' · السعر مش متسجل'}</div></div>
              <div><input data-unit="${esc(u.id)}" data-acc="${esc(a.key)}" type="text" inputmode="decimal" value="${esc(cur != null ? cur : defQty)}" placeholder="${esc(defQty)}" aria-label="${esc(ad.name || a.key)}"></div>
              <label class="chip ${perLeaf ? 'on' : ''}" style="white-space:nowrap"><input type="checkbox" data-accleaf="${esc(u.id)}|${esc(a.key)}" ${perLeaf ? 'checked' : ''} style="width:auto;min-height:auto;margin-inline-end:4px">${t('acc.perLeaf')}</label>
            </div>
            ${perLeaf ? `<div class="muted" style="font-size:12px;margin:-2px 2px 6px">${t('acc.perLeafNote', { n: arDigits(leaves) })}</div>` : ''}`;
          }).join('')}
        </div>` : ''}
      </details>
      <div class="out"><span data-out="${esc(u.id)}"></span></div>
    </div>`;
  };

  const extraRow = (e, i) => `<div class="row" data-erow="${i}" style="margin-bottom:8px">
      <div style="flex:2"><input data-extra="${i}" data-field="name" value="${esc(e.name || '')}" placeholder="اسم البند" list="extras"></div>
      <div><input data-extra="${i}" data-field="qty" type="text" inputmode="decimal" value="${esc(e.qty == null ? 1 : e.qty)}" placeholder="عدد"></div>
      <div><input data-extra="${i}" data-field="amount" type="text" inputmode="decimal" value="${esc(e.amount || '')}" placeholder="مبلغ"></div>
      <button class="x" data-delx="${i}" aria-label="مسح">✕</button>
    </div>`;

  // صور الفتحات: مربوطة بالأمر والوحدة، وبتتقري من مخزن الصور
  const renderShots = async () => {
    if (!draft.id) return;
    let rows = [];
    try { rows = await listOrderPhotos(draft.id); } catch (err) { void err; }
    const byKey = groupByOpening(rows);
    for (const box of root.querySelectorAll('[data-shots]')) {
      const key = box.dataset.shots;
      const list = byKey[key] || [];
      const cnt = root.querySelector(`[data-shotcount="${key}"]`);
      if (cnt) cnt.textContent = list.length ? `${list.length} صورة` : 'مفيش صورة';
      box.innerHTML = list.map((p) => `<span style="position:relative;display:inline-block">
        <img data-photo="${esc(p.id)}" alt="صورة الفتحة" style="width:64px;height:64px;object-fit:cover;border-radius:8px;border:1px solid #ddd">
        <button type="button" data-shotdel="${esc(p.id)}" aria-label="مسح الصورة" style="position:absolute;top:-6px;inset-inline-end:-6px;border:none;background:#b03030;color:#fff;border-radius:50%;width:18px;height:18px;font-size:11px;line-height:1">✕</button>
      </span>`).join('');
      hydratePhotos(box);
      for (const b of box.querySelectorAll('[data-shotdel]')) {
        b.onclick = async () => { await deleteOrderPhoto(b.dataset.shotdel); await renderShots(); };
      }
    }
    for (const inp of root.querySelectorAll('[data-shot]')) {
      if (inp.dataset.wired) continue;
      inp.dataset.wired = '1';
      inp.onchange = async () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        try {
          await attachOrderPhoto({ orderId: draft.id, key: inp.dataset.shot, file: f });
          toast('الصورة اتحفظت');
          await renderShots();
        } catch (err) { toast(err.message); }
        inp.value = '';
      };
    }
  };
  // ===== شريط الخطوات الأربعة =====
  // أمر الشغل بيمشي: السلسلة → الشكل → المقاس → الزجاج واللون.
  // الشريط بيقول كل خطوة تمام ولا ناقصة وإيه الناقص بالظبط، وبيوّدي على مكان الإصلاح.
  const STEP_ANCHOR = { system: '#units', shape: '#shapeCard', size: '#units', finish: '#units' };
  let showAll = false;      // المستخدم طلب يشوف كل حاجة
  let focusKey = null;      // الخطوة اللي هو واقف عليها
  const paintSteps = () => {
    const el = $('#stepsCard', root);
    if (!el) return;
    let sum;
    try { sum = stepsSummary(draft, state.settings || {}); } catch (e) { el.hidden = true; return; }
    const open = focusKey ? (sum.find((x) => x.key === focusKey) || sum.find((x) => !x.done)) : sum.find((x) => !x.done);
    const idx = open ? sum.findIndex((x) => x.key === open.key) : sum.length - 1;
    const price = (() => { try { return stepPrice(draft, state.settings || {}, open ? open.key : 'finish'); } catch (e) { return { total: null, reason: '' }; } })();
    el.innerHTML = `
      <h2>${t('steps.title')}</h2>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${sum.map((x, i) => `<button type="button" class="btn" data-step="${esc(x.key)}"
            style="flex:1 1 45%;min-width:0;padding:8px 6px;font-size:13px;${x.done ? 'background:#e8f3ef;border-color:#2f6f5f' : 'background:#fff6e6;border-color:#b06a00'}">
            ${arDigits(i + 1)}. ${esc(x.label)} ${x.done && !x.warn.length ? '✓' : `<span style="font-size:11px;font-weight:400">${esc(t('steps.needsConfirm'))}</span>`}
          </button>`).join('')}
      </div>
      ${(() => {
        // كل خطوة لسه مش «تمام» بتقول سببها — سواء ناقصة ولا فيها تحذير (زي سلسلة تقديرية)
        const lines = sum.filter((x) => !(x.done && !x.warn.length))
          .map((x) => ({ label: x.label, why: x.missing.map((m) => m.why).join(' · ') }));
        if (!lines.length) return `<p class="note" style="margin:8px 2px 0">${t('steps.allDone')}</p>`;
        const first = open ? lines.find((l) => l.label === open.label) : null;
        const rest = lines.filter((l) => l !== first);
        return (first ? `<p class="note" style="margin:6px 2px 0;color:#8a4b00">${esc(first.why)}</p>` : '')
          // اسم الخطوة قبل السبب — إلا لو السبب نفسه بيبدأ بيها (مش عايزين «السلسلة: السلسلة تقديرية»)
          + rest.map((l) => `<p class="note" style="margin:4px 2px 0;font-size:12px;color:#8a4b00">${l.why.startsWith(l.label) ? esc(l.why) : esc(l.label) + ': ' + esc(l.why)}</p>`).join('');
      })()}
      <div class="sum" style="margin-top:6px"><span>${t('steps.priceSoFar')}</span><b>${price.total == null ? esc(price.reason || 'لسه مش محسوب') : egp(price.total)}</b></div>
      <div class="row" style="gap:6px;margin-top:8px">
        <button type="button" class="btn" data-stepnav="-1" ${idx === 0 ? 'disabled' : ''}>${t('steps.prev')}</button>
        <button type="button" class="btn primary" data-stepnav="1" ${idx === ORDER_STEPS.length - 1 ? 'disabled' : ''}>${t('steps.next')}</button>
        <button type="button" class="btn" data-stepnav="all">${t('steps.showAll')}</button>
      </div>`;
    // وضع «خطوة واحدة في الشاشة»: الشاشة بتعرض كارت الخطوة الحالية بس، وأي حد يقدر يشوف الكل بزر واحد
    const focus = showAll ? 'all' : (open ? open.key : 'finish');
    root.dataset.focus = focus;
    for (const b of el.querySelectorAll('[data-stepnav]')) {
      b.onclick = () => {
        const d = b.dataset.stepnav;
        if (d === 'all') { showAll = true; paintSteps(); return; }
        showAll = false;
        const next = Math.max(0, Math.min(ORDER_STEPS.length - 1, (open ? stepIndex(open.key) : ORDER_STEPS.length - 1) + Number(d)));
        focusKey = ORDER_STEPS[next].key;
        paintSteps();
        const anchor = $(STEP_ANCHOR[focusKey] || '#units', root);
        if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    }
    for (const b of el.querySelectorAll('[data-step]')) {
      b.onclick = () => {
        const key = b.dataset.step;
        const miss = stepMissing(draft, key, state.settings || {});
        const block = miss.filter((m) => m.blocking !== false);
        if (block.length && !canGoTo(draft, state.settings || {}, key)) {
          toast(`${ORDER_STEPS[stepIndex(key)].label}: ${block[0].why}`);
          const target = $(STEP_ANCHOR[block[0].fix] || '#units', root) || $('#units', root);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        const anchor = $(STEP_ANCHOR[key] || '#units', root);
        if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (!block.length) toast(`${ORDER_STEPS[stepIndex(key)].label}: ${t('steps.done')}`);
      };
    }
  };
  // الشريط بيتحدّث مع أي كتابة أو اختيار في الشاشة (المقاس، السلسلة، الزجاج...) — مش لازم حد يدوس حاجة
  let stepsTick = 0;
  const queueSteps = () => { if (stepsTick) return; stepsTick = requestAnimationFrame(() => { stepsTick = 0; try { paintSteps(); } catch (e) { void e; } }); };
  root.addEventListener('input', queueSteps, true);
  root.addEventListener('change', queueSteps, true);
  root.addEventListener('click', queueSteps, true);
  const renderUnits = () => { unitsBox.innerHTML = draft.units.map(unitCard).join(''); hydratePhotos(unitsBox); renderShots(); try { paintShapes(); } catch (e) { void e; } try { paintSteps(); } catch (e) { void e; } };
  const renderExtras = () => { extrasBox.innerHTML = draft.extras.map(extraRow).join(''); };
  try { paintSteps(); } catch (e) { void e; }

  // اللي مكتوب على الشاشة هو الحقيقة: الموبايل بيرجّع الصفحة بقيمها من غير ما يبعت input
  // (تاب اتقفل في الخلفية، استرجاع صفحة، autofill، أو كيبورد بيعمل composition)، فبنقرأ الخانات
  // من الشاشة الأول وبعدين بنحسب — بدل ما الحساب يفضل على نسخة قديمة والدرف والارتفاع مش شايفينهم.
  const syncFromDom = () => {
    let bad = 0;
    root.querySelectorAll('[data-unit]').forEach((el) => {
      const u = draft.units.find((x) => x.id === el.dataset.unit);
      if (!u) return;
      if (el.validity && el.validity.badInput) { bad += 1; return; }
      if (el.dataset.acc) u.accessoryQty = { ...(u.accessoryQty || {}), [el.dataset.acc]: el.value };
      else u[el.dataset.field] = el.value;
    });
    root.querySelectorAll('input[data-extra]').forEach((el) => {
      const i = Number(el.dataset.extra);
      if (draft.extras[i]) draft.extras[i][el.dataset.field] = el.value;
    });
    root.querySelectorAll('[data-draft]').forEach((el) => {
      if (el.dataset.draft === 'customerId') return; // الاختيار ده ليه منطقته (بيجيب بيانات العميل كمان)
      draft[el.dataset.draft] = el.value;
    });
    return bad;
  };

  const refresh = () => {
    const bad = syncFromDom();
    const c = computeOrder(draft, state.settings);
    const cutLink=$('#cutBtn',root);
    const blocked=(draft.units||[]).some(u=>!u.profileSystem);
    cutLink.setAttribute('aria-disabled',String(blocked));
    cutLink.title=blocked?t('ded.unset'):'';
    for (const u of draft.units) {
      // معادلة التخصيم بتتحدّث مع عدد الدرف والقطاع زي باقي الكارت
      const eqEl = root.querySelector(`#eq-${u.id}`);
      if (eqEl) eqEl.innerHTML = equationHtml(u);
      const el = root.querySelector(`[data-out="${u.id}"]`);
      if (!el) continue;
      const line = c.lines.find((l) => l.unitId === u.id);
      const reason = (c.problems.find((p) => p.unitId === u.id) || {}).reason;
      el.innerHTML = line
        ? (line.missingPrice
          ? `${line.areaM2} م² · <b>السعر مش متسجل — سجّله في الإعدادات</b>`
          : `${line.areaM2} م² × ${egp(line.pricePerM2)} = <b>${egp(line.total)}</b>`)
        : (unitSizeState(u) === 'empty'
          ? '<span class="muted">اكتب العرض والارتفاع بالسنتيمتر</span>'
          : `<span class="muted">${esc(reason || '—')}</span>`);
    }
    $('#total', root).textContent = blocked ? t('ded.unset') : c.error ? 'خطأ'
      // مفيش رقم لسه؟ بنقول كده بكلام — ممنوع صفر مكان رقم حقيقي
      : (c.priceLocked ? 'السعر مش متسجل' : c.total == null ? t('steps.notYet') : egp(c.total));
    // وسم السعر التقديري: لو الإجمالي محسوب من التكلفة + الهامش، لازم يبان جنبه
    const tagEl = $('#estPriceTag', root);
    if (tagEl) {
      const tag = blocked || c.priceLocked ? null : priceEstimateTag(c);
      tagEl.hidden = !tag;
      tagEl.textContent = tag || '';
    }
    const w = $('#warn', root);
    const msgs = [...(c.warnings || [])];
    if (c.error) msgs.unshift(c.error);
    $('#save',root).textContent=blocked?t('ded.saveDraft'):t('ded.saveOrder');
    if (!blocked && c.priceLocked && (c.missingPrices || []).length) msgs.push('ناقص تسجيل: ' + c.missingPrices.join(' · '));
    else if (!blocked && c.priceLocked) msgs.push('فيه بند سعره مش متسجل — سجّله في الإعدادات قبل ما تصدر سعر.');
    if (bad) msgs.unshift('فيه خانة فيها رقم مش مقروء — اكتب الرقم لوحده من غير حروف');
    if (msgs.length) { w.hidden = false; w.textContent = msgs.join(' · '); } else { w.hidden = true; }
    drawNeed(blocked?{...c,priceLocked:false}:c);
    return c;
  };

  // شريط الناقص: نفس قايمة orderChecklist اللي بتمنع الطباعة والمشاركة، عشان الشاشتين ما يتناقضوش
  const drawNeed = (c) => {
    const box = $('#need', root);
    if (!box) return;
    const items = orderChecklist(draft, c);
    if (!items.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = `<div class="need-head">${items.length === 1 ? 'ناقص حاجة واحدة' : 'ناقص ' + items.length + ' حاجات'} — اضغط عليها تروح لمكانها</div>
      <div class="chips">${items.map((it) => `<button type="button" class="chip" data-fix="${esc(it.fix)}">${esc(it.label)}</button>`).join('')}</div>`;
  };

  // كل بند في الشريط بيفتح مكانه: العميل، الوحدة اللي مقاسها ناقص، أو أسعار الإعدادات
  $('#need', root).addEventListener('click', (e) => {
    const b = e.target.closest('[data-fix]');
    if (!b) return;
    const fix = b.dataset.fix;
    if (fix === 'customer') {
      const sel = root.querySelector('select[data-draft=customerId]');
      if (sel) { sel.scrollIntoView({ block: 'center' }); sel.focus(); }
    } else if (fix === 'addUnit') {
      draft.units.push(defaultUnit(MS()));
      renderUnits(); refresh();
    } else if (fix.startsWith('unit:')) {
      const id = fix.slice(5);
      const card = root.querySelector(`[data-card="${id}"]`);
      const input = card && card.querySelector('input[data-field=widthCm]');
      if (input) { input.scrollIntoView({ block: 'center' }); input.focus(); }
    } else if(fix==='settingsProfile'){
      location.hash='#/settings/profile-setup';
    } else if (fix === 'settings') {
      location.hash = '#/settings';
    }
  });
  root.addEventListener('change', async (e) => {
    const tot = e.target;
    // أرقام حشو المطبخ: بتتحفظ على نوع الشغل كله وبإعادة رسم فورية
    if (tot.dataset && tot.dataset.fit) {
      const def = (MS().systems || {})[draft.units[0] && draft.units[0].system] || {};
      const type = (draft.units.find((x) => (x.system === 'kitchen')) || {}).system || 'kitchen';
      const sysDef = (MS().systems || {})[type] || def;
      sysDef.fittings = { ...(sysDef.fittings || {}), [tot.dataset.fit]: pnum(tot.value), source: 'practice', sourceLabel: 'عرف ورش — مفيش جدول منشور للمطبخ' };
      await saveWorkshop();
      await db.saveSettings(MS());
      renderUnits(); refresh();
      toast('اتحفظ رقم الحشو');
      return;
    }
    // القطاع بيتغير → قايمة ألوانه بتتغير معاه
    if (tot.dataset && tot.dataset.unit && tot.dataset.field === 'profileSystem') {
      syncFromDom();
      const edited=draft.units.find(u=>u.id===tot.dataset.unit);
      if(edited){
        edited.deductionDetailsOpen=true;edited.deductionH1Mm='';edited.weldAllowanceMm='';
        const basis=MS().profileSystems[edited.profileSystem]?.basis||'frame';
        if(edited.enteredDeductionBasis && edited.enteredDeductionBasis!==basis){edited.widthCm='';edited.heightCm='';toast(t('ded.basisChanged'));}
        edited.enteredDeductionBasis=basis;
      }
      renderUnits(); refresh(); return;
    }
    // أي خانة: بعض الكيبوردات بتبعت change بس من غير input — بنحسب من نفس المكان
    if (tot.dataset && (tot.dataset.unit || tot.dataset.extra != null || tot.dataset.draft)) refresh();
    if (tot.id !== 'materialSel') return;
    draft.material = e.target.value;
    draft.units = [defaultUnit(MS())];
    draft.priceByType = {};
    renderUnits(); refresh();
  });

  root.addEventListener('input', (e) => {
    const tot = e.target;
    if (tot.dataset.unit) {
      const u = draft.units.find((x) => x.id === tot.dataset.unit);
      if (u) {
        if (tot.dataset.acc) {
          u.accessoryQty = { ...(u.accessoryQty || {}), [tot.dataset.acc]: tot.value };
        } else {
          u[tot.dataset.field] = tot.value;
        }
        refresh();
      }
    } else if (tot.dataset.extra != null) {
      const i = Number(tot.dataset.extra);
      if (draft.extras[i]) { draft.extras[i][tot.dataset.field] = tot.value; refresh(); }
    } else if (tot.dataset.draft) {
      draft[tot.dataset.draft] = tot.value;
      if (tot.dataset.draft === 'customerId') {
        const c = customerOf(tot.value);
        draft.customer = c ? { name: c.name, phone: c.phone, address: c.address } : { name: '', phone: '', address: '' };
      }
      refresh();
    }
  });

  root.addEventListener('change', (e) => {
    const tot = e.target;
    if (tot.dataset.unit && tot.dataset.field === 'system') {
      const u = draft.units.find((x) => x.id === tot.dataset.unit);
      if (u) {
        const fresh = defaultUnit(MS(), tot.value);
        const basis=MS().profileSystems[fresh.profileSystem]?.basis||'frame';
        const same=u.enteredDeductionBasis===basis;
        Object.assign(u,fresh,{id:u.id,widthCm:same?u.widthCm:'',heightCm:same?u.heightCm:'',count:u.count,enteredDeductionBasis:basis,deductionH1Mm:'',weldAllowanceMm:''});
        renderUnits(); refresh();
      }
    }
  });

  root.addEventListener('click', (e) => {
    const tot = e.target.closest('button');
    if (!tot) return;
    if (tot.dataset.catcolour) { openColourSheet(tot.dataset.catcolour); return; }
    // شيب اللون: بيختار نفس اللون في القايمة وبيرسم من جديد
    if (tot.dataset.colorpick) {
      const u = draft.units.find((x) => x.id === tot.dataset.colorunit);
      const sel = root.querySelector(`select[data-unit="${tot.dataset.colorunit}"][data-field="color"]`);
      if (u) { u.color = tot.dataset.colorpick; if (sel) sel.value = tot.dataset.colorpick; renderUnits(); refresh(); }
      return;
    }
    if (tot.dataset.accleaf) {
      const [uid, key] = String(tot.dataset.accleaf).split('|');
      const u = draft.units.find((x) => x.id === uid);
      if (u) {
        u.accessoryLeaf = { ...(u.accessoryLeaf || {}), [key]: !!tot.checked };
        if (!tot.checked) delete u.accessoryLeaf[key];
        renderUnits(); refresh();
      }
      return;
    }
    if (tot.dataset.opendir) {
      const u = draft.units.find((x) => x.id === tot.dataset.opendir);
      if (u) { u.openDir = tot.dataset.dir; renderUnits(); refresh(); }
      return;
    }
    if (tot.dataset.shape) {
      const shapeKey = tot.dataset.shape;
      const rules = shapeRulesFor(shapeKey, currentProfileForShapes(), state.settings || {});
      if (!rules.ok) {
        // مفيش قاعدة للقطاع ده: بنقول السبب، ومش بنضيف وحدة بأرقام مخترعة
        const note = $('#shapeNote', root);
        if (note) {
          note.hidden = false;
          note.textContent = rules.why === 'profile-missing' ? t('shape.noProfile') : t('shape.noRule');
        }
        return;
      }
      const base = defaultUnit(MS());
      // الوحدة الجديدة بتاخد القطاع اللي اتاختار في الأمر، مش تبدأ فاضية
      base.profileSystem = base.profileSystem || currentProfileForShapes();
      const made = unitFromShape(shapeKey, { profileSystem: base.profileSystem, glass: base.glass, color: base.color });
      Object.assign(base, {
        system: made.system, leaves: made.leaves, opensFrom: made.opensFrom, shapeKey: made.shapeKey,
        widthCm: made.widthCm, heightCm: made.heightCm, screen: made.screen,
        ...(made.glass ? { glass: made.glass } : {})
      });
      draft.units.push(base);
      const note = $('#shapeNote', root);
      if (note) { note.hidden = true; note.textContent = ''; }
      renderUnits(); refresh();
      return;
    }
    if (tot.id === 'addUnit') { draft.units.push(defaultUnit(MS())); renderUnits(); refresh(); }
    if (tot.id === 'addExtra') { draft.extras.push({ name: '', amount: '', qty: 1 }); renderExtras(); }
    if (tot.dataset.del) { draft.units = draft.units.filter((u) => u.id !== tot.dataset.del); renderUnits(); refresh(); }
    if (tot.dataset.delx != null) { draft.extras.splice(Number(tot.dataset.delx), 1); renderExtras(); refresh(); }
    if(tot.id==='save'){
      if(draft.units.some(u=>!u.profileSystem)){
        syncFromDom();const copy=structuredClone(draft);
        db.openDB().then(h=>{if(!h)throw new Error('storage');return db.put('settings',{key:orderDraftKey,value:copy});}).then(()=>{state.unfinishedOrders[orderDraftKey]=copy;toast(t('ded.draftSaved'));}).catch(()=>toast(departureCopy.failure));
      } else saveDraft(existing, tot);
    }
  });

  // كتالوج الألوان: نوع (قطاع/حلو/كلادينج) ← ماركة ← لون بالكود والاسم.
  // الاختيار بيتحفظ نسخة كاملة على البند (colourRef)، فتعديل الكتالوج بعدين مش بيغيّر أمر متفق عليه.
  function openColourSheet(unitId) {
    const unit = draft.units.find((x) => x.id === unitId);
    if (!unit) return;
    unit.deductionDetailsOpen = true; // القسم يفضل مفتوح بعد ما نرجع من الكتالوج
    document.querySelectorAll('#colourPicker').forEach((d) => d.remove());
    const dialog = document.createElement('dialog');
    dialog.id = 'colourPicker';
    dialog.className = 'card no-print';
    dialog.style.cssText = 'width:min(94%,520px);max-height:88dvh;border:1px solid var(--line);color:var(--ink);background:var(--card);padding:0;overflow:hidden';
    document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    const ref = unit.colourRef || {};
    const fabricUnit = isFabricUnit(unit, state.settings);
    let type = COLOUR_TYPES.some((x) => x.key === ref.type) ? ref.type : (fabricUnit ? 'fabric' : 'profile');
    let maker = ref.maker || '';
    let query = '';

    const pickEntry = (entry) => {
      const next = applyColourChoice(unit, entry);
      unit.color = next.color;
      unit.colourRef = next.colourRef;
      toast(t('colour.picked', { name: next.colourRef.label }));
      dialog.close();
      renderUnits();
      refresh();
    };
    const pickLegacy = (name) => {
      unit.color = name;
      delete unit.colourRef;
      toast(t('colour.picked', { name }));
      dialog.close();
      renderUnits();
      refresh();
    };

    const row = (it) => `<button type="button" class="btn" data-cpcode="${esc(it.code || '')}" data-cpmk="${esc(it.maker)}" data-cptype2="${esc(it.type)}"
        style="display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;height:auto;min-height:44px;padding:9px 10px;margin-bottom:6px;text-align:start">
        <span style="flex:1">${esc(it.name || it.code || '—')}</span>
        <span class="muted" style="font-size:12px">${it.name && it.code ? `<bdi dir="ltr">${esc(it.code)}</bdi>` : (it.code ? t('colour.noName') : t('colour.noCode'))}</span>
      </button>`;

    const render = () => {
      const makers = makersOf(type);
      if (!makers.some((m) => m.maker === maker)) maker = (makers[0] || {}).maker || '';
      const current = makers.find((m) => m.maker === maker) || null;
      let body = '';
      if (query.trim()) {
        const rows = searchColours(query, 60);
        const makerHits = searchMakers(query, 6);
        const hitBtn = (m) => `<button type="button" class="btn" data-cpmakerhit="${esc(m.type)}" data-cpmakerhitname="${esc(m.maker)}"
          style="display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;height:auto;min-height:44px;padding:9px 10px;margin-bottom:6px;text-align:start">
          <span style="flex:1">${esc(m.maker)}</span>
          <span class="muted" style="font-size:12px">${t('colour.noPublishedCatalogue')}</span>
        </button>`;
        body = (makerHits.length ? `<div class="muted" style="font-size:12px;margin:0 0 6px">${t('colour.makersTitle')}</div>` + makerHits.map(hitBtn).join('') : '')
          + (rows.length
            ? `<p class="muted" style="font-size:12px;margin:0 0 6px">${esc(t('colour.results', { n: arDigits(rows.length) }))}</p>` + rows.map((it) => row(it)).join('')
            : (makerHits.length ? '' : `<p class="muted">${t('colour.noMatch')}</p>`));
      } else if (current) {
        const notes = (current.notes || []).map((n) => `<p class="muted" style="font-size:12px;margin:2px 0 8px">${esc(n)}</p>`).join('');
        const groups = (current.groups || []).filter((g) => (g.items || []).length);
        body = notes + (groups.length
          ? groups.map((g) => `<div style="margin-bottom:10px">
              <div class="muted" style="font-size:12px;margin:2px 0 6px">${esc(g.label)}</div>
              ${(g.items || []).map((it) => row({ ...it, maker: current.maker, type })).join('')}
            </div>`).join('')
          : `<p class="muted">${t('colour.makerNotesOnly')}</p>`);
        if (current.source) body += `<p class="muted" style="font-size:11px;word-break:break-all">${esc(t('colour.source', { url: current.source }))}</p>`;
      }
      if (type === 'panel' && (CATALOGUE.panelNotes || []).length) {
        body += (CATALOGUE.panelNotes || []).map((n) => `<p class="muted" style="font-size:12px">${esc(n)}</p>`).join('');
      }
      const legacy = (state.settings || {}).profileSystems && type === 'profile'
        ? `<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px">
            <div class="muted" style="font-size:12px;margin-bottom:6px">${t('colour.legacySection')}</div>
            <div class="chips" style="gap:6px">
              ${finishesOf(MS(), unit.profileSystem).map((f) => `<button type="button" class="chip ${(!unit.colourRef && f.name === (unit.color || 'أبيض')) ? 'on' : ''}" data-cplegacy="${esc(f.name)}">
                <span class="swatch" style="background:${esc(f.hex || '#cccccc')}"></span><span>${esc(finishLabel(f))}</span></button>`).join('')}
            </div>
          </div>`
        : '';
      dialog.innerHTML = `
        <div style="padding:12px 12px 8px;border-bottom:1px solid var(--line)">
          <div class="row" style="justify-content:space-between;align-items:center">
            <h2 style="margin:0;font-size:17px">${t('colour.title')}</h2>
            <button type="button" class="btn" id="cpClose" style="height:40px">${t('colour.done')}</button>
          </div>
          <div class="row" style="gap:6px;margin-top:8px">
            ${COLOUR_TYPES.map((x) => `<button type="button" class="btn ${type === x.key ? 'primary' : ''}" data-cptype="${x.key}" style="flex:1;height:42px">${esc(colourTypeLabel(x.key))}</button>`).join('')}
          </div>
          <input id="cpSearch" type="search" placeholder="${esc(t('colour.search'))}" value="${esc(query)}" style="width:100%;height:44px;margin-top:8px;font-size:15px">
          ${!query.trim() ? `<div class="chips" style="gap:6px;margin-top:8px">
            ${makers.map((m) => `<button type="button" class="chip ${maker === m.maker ? 'on' : ''}" data-cpmaker="${esc(m.maker)}">${esc(m.maker)}${m.country ? ' · ' + esc(m.country) : ''}</button>`).join('')}
          </div>` : ''}
        </div>
        <div style="padding:10px 12px 16px;max-height:56dvh;overflow:auto">${body}${legacy}
          <p class="muted" style="font-size:11px;margin-top:10px">${esc(t('colour.checked', { date: CATALOGUE_CHECKED, note: CATALOGUE_NOTE }))}</p>
        </div>`;
      dialog.querySelector('#cpClose').onclick = () => dialog.close();
      dialog.querySelectorAll('[data-cptype]').forEach((b) => {
        b.onclick = () => { type = b.dataset.cptype; maker = ''; render(); };
      });
      dialog.querySelectorAll('[data-cpmaker]').forEach((b) => {
        b.onclick = () => { maker = b.dataset.cpmaker; render(); };
      });
      const search = dialog.querySelector('#cpSearch');
      let timer = null;
      search.oninput = () => {
        query = search.value;
        clearTimeout(timer);
        timer = setTimeout(() => { render(); const s2 = dialog.querySelector('#cpSearch'); if (s2) { s2.focus(); s2.setSelectionRange(s2.value.length, s2.value.length); } }, 180);
      };
      dialog.querySelectorAll('[data-cpmakerhit]').forEach((b) => {
        b.onclick = () => { type = b.dataset.cpmakerhit; maker = b.dataset.cpmakerhitname; query = ''; render(); };
      });
      dialog.querySelectorAll('[data-cpcode],[data-cplegacy]').forEach((b) => {
        b.onclick = () => {
          if (b.dataset.cplegacy) { pickLegacy(b.dataset.cplegacy); return; }
          const it = catalogueColour(b.dataset.cptype2 || type, b.dataset.cpmk, b.dataset.cpcode || '');
          if (!it) { toast(t('colour.missing')); return; }
          pickEntry(it);
        };
      });
    };
    render();
    dialog.showModal();
  }

  renderUnits(); renderExtras(); refresh();
  // الشاشة مفتوحة: أي رجوع للتطبيق بعد ما الموبايل قفل التاب بيعيد الحساب من اللي على الشاشة
  refreshEditor = refresh;
  const initial=JSON.stringify(draft);
  registerScreenDraft({dirty:()=>JSON.stringify(draft)!==initial,save:async()=>{
    if(!db.isPersistent())return false;
    syncFromDom();await db.put('settings',{key:orderDraftKey,value:structuredClone(draft)});
    state.unfinishedOrders[orderDraftKey]=structuredClone(draft);state.draft=null;return true;
  },discard:()=>{state.draft=null;}});
  // حفظ تلقائي: كل ٥ ثواني بعد آخر تغيير. قبل كده الكتابة كانت بتضيع لو الصفحة اتعملها
  // إعادة تحميل أو التاب اتقفل — المسودة كانت بتتحفظ بس عند التنقل بين الشاشات.
  startEditorAutoSave(root, draft, syncFromDom, orderDraftKey, initial);
}

// مؤقت الحفظ التلقائي لمسودة الأمر (واحد بس في أي وقت)
let editorAutoTimer = null;
function startEditorAutoSave(root, draft, syncFromDom, draftKey, initialJson) {
  if (editorAutoTimer) { clearInterval(editorAutoTimer); editorAutoTimer = null; }
  let saved = initialJson;
  const tick = async () => {
    // الشاشة اتغيّرت: المؤقت يقف بدل ما يفضل يكتب مسودة من شاشة مش موجودة
    if (!root.isConnected) { clearInterval(editorAutoTimer); editorAutoTimer = null; return; }
    try {
      if (!db.isPersistent || !db.isPersistent()) return;
      syncFromDom();
      const now = JSON.stringify(draft);
      if (now === saved) return;
      await db.put('settings', { key: draftKey, value: structuredClone(draft) });
      state.unfinishedOrders[draftKey] = structuredClone(draft);
      saved = now;
    } catch (e) { void e; }
  };
  editorAutoTimer = setInterval(tick, 5000);
  // إعادة التحميل أو قفل التاب: نحفظ قبل الخروج كمان
  const flush = () => { if (root.isConnected) tick(); };
  window.addEventListener('beforeunload', flush);
  document.addEventListener('visibilitychange', flush);
}

// قفل الحفظ: ضغطة واحدة = أمر واحد. من غير القفل ده، أي نداء تاني (زرار، إعادة رسم،
// شيت «في تغييرات») بينشئ أمر جديد بنفس المحتوى — وده اللي كان بيخلي الأمر «يضيع» بين نسخ مكررة.
let savingOrder = false;
// مفتاح المسودة اللي شاشة الأمر كتبت تحته فعلاً (للجديد: ...:new مش ...:<id>)
let editorDraftKey = null;
async function saveDraft(existing, btn = null) {
  if (savingOrder) return;
  const draft = state.draft;
  if (!draft) return;
  savingOrder = true;
  if (btn) btn.disabled = true;
  try {
    await saveDraftInner(existing);
  } finally {
    savingOrder = false;
    if (btn && btn.isConnected) btn.disabled = false;
  }
}

async function saveDraftInner(existing) {
  const draft = state.draft;
  // الأمر بياخد رقمه مرة واحدة، وأي حفظ تاني بيحدّث نفس الأمر بدل ما يعمل نسخة جديدة.
  if (!draft.id) draft.id = uid('o');
  const known = existing || state.orders.find((o) => o.id === draft.id) || null;
  const draftKey=`unfinished-order:${wid()}:${known?.id||draft.id}`;
  if (!db.isPersistent() && !await confirmSheet('التطبيق مش قادر يحفظ على الجهاز. الأمر هيتعرض بس ومش هيفضل بعد ما تقفل التطبيق. تحفظ كده؟')) return;
  if (!draft.customerId) { toast('اختار العميل الأول'); return; }
  if (refreshEditor) refreshEditor();
  // أجور الصنايعية المربوطة بالأمر بتدخل التكلفة المحفوظة — من غيرها تكلفة الأمر
  // (اللي التقارير وربح الشهر بيقروا منها) بتطلع أقل من الحقيقة والربح أعلى.
  const wagesOfOrder = orderWagesOf({ id: known ? known.id : draft.id }, state.wages || [], state.settings);
  const c = computeOrder(wagesOfOrder.length ? { ...draft, wages: wagesOfOrder } : draft, state.settings);
  if (c.error || !c.lines.length) { toast(c.error || 'مفيش وحدة كاملة — كمّل المقاسات'); return; }
  const rec = orderRecord({ ...draft, id: known ? known.id : draft.id, status: known ? known.status : 'new' }, c);
  rec.workshopId = wid();
  // الأمر اللي بيتولد من تصميم بيفضل مربوط بيه بالبصمة، عشان نعرف بعدين لو التصميم اتغيّر.
  const srcDesign = state.designToConvert ? (state.designs || []).find((d) => d.id === state.designToConvert) : null;
  if (srcDesign && !known) {
    rec.designRef = { designId: srcDesign.id, hash: designHash(srcDesign) };
  }
  // نسخة الرسم: نسجّل الإصدار قبل الحفظ لو التصميم اتغير فعلًا
  try { await logDesignRevision(existing || null, rec, { kind: existing ? 'edit' : 'create' }); } catch (err) { console.warn('designlog', err); }
  if (existing) rec.status = existing.status;
  rec.status = rec.status || 'new';
  await db.put('orders', rec);
  if (srcDesign && !known) {
    const linked = { ...srcDesign, orderId: rec.id, orderAt: rec.date || todayISO(), updatedAt: new Date().toISOString() };
    try { await db.put('designs', linked); } catch (err) { console.warn('design-link', err); }
    state.designs = (state.designs || []).map((d) => (d.id === linked.id ? linked : d));
    state.designToConvert = null;
  }
  const i = state.orders.findIndex((o) => o.id === rec.id);
  if (i >= 0) state.orders[i] = rec; else state.orders.push(rec);
  // مقاسات العميل بتتحفظ مع الأمر، عشان تلاقيها جاهزة في أمره الجاي
  try {
    const msr = measurementsFromOrder(rec);
    if (msr.openings.length) {
      await db.put('measurements', msr);
      state.measurements = [...(state.measurements || []).filter((m) => m.id !== msr.id), msr];
    }
  } catch (e) { void e; }
  state.draft = null;
  // الأمر الجديد بيتكتب تحت ...:new (وقت الحفظ بيتاخد له id)، فبنمسح المفتاحين:
  // ده اللي كان بيسيب مسودة قديمة ترجع أول ما تفتح أمر جديد تاني
  for (const k of new Set([draftKey, editorDraftKey, `unfinished-order:${wid()}:new`])) {
    if (!k) continue;
    delete state.unfinishedOrders?.[k];
    await db.del('settings', k).catch(() => {});
  }
  editorDraftKey = null;
  permitLeaving();
  toast('تم حفظ الأمر');
  location.hash = `#/order/${rec.id}`;
}

// شيت باسورد للنسخة السحابية: نفس الباسورد بيشفّر النسخة ويفتحها. مفيش باسورد بيتخزن.
function openDirName(dir) {
  return dir === 'left' ? t('open.left') : dir === 'sliding' ? t('open.sliding') : t('open.right');
}

function cloudPasswordSheet({ title, confirmLabel, onSubmit }) {
  document.querySelectorAll('#cloudPw').forEach((d) => d.remove());
  const dialog = document.createElement('dialog');
  dialog.id = 'cloudPw';
  dialog.className = 'card no-print';
  dialog.style.cssText = 'width:min(92%,440px);border:1px solid var(--line);color:var(--ink);background:var(--card)';
  dialog.innerHTML = `<form>
    <h2 style="margin:0 0 8px">${esc(title)}</h2>
    <label for="cloudPwInput">${t('cloud.password')}</label>
    <input id="cloudPwInput" type="password" autocomplete="off" required minlength="12" maxlength="1024">
    <p class="muted" id="cloudPwMsg" role="status" style="font-size:12px"></p>
    <button type="submit" class="btn primary block">${esc(confirmLabel)}</button>
    <button type="button" class="btn block" id="cloudPwClose" style="margin-top:8px">${t('cloud.close')}</button>
  </form>`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  const form = dialog.querySelector('form');
  const input = dialog.querySelector('#cloudPwInput');
  const msg = dialog.querySelector('#cloudPwMsg');
  dialog.querySelector('#cloudPwClose').onclick = () => dialog.close();
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (input.value.length < 12) { msg.textContent = t('cloud.shortPassword'); return; }
    const password = input.value;
    input.value = '';
    msg.textContent = t('cloud.wait');
    try { await onSubmit(password, (m) => { msg.textContent = m; }); dialog.close(); }
    catch (err) {
      const code = err && err.message ? err.message : '';
      msg.textContent = code === 'cloud-wrong-password' ? t('cloud.wrongPassword')
        : code === 'short-password' ? t('cloud.shortPassword')
        : code || t('cloud.failed');
    }
  };
  dialog.showModal();
  input.focus();
}

// ===== عرض أمر الشغل =====
const colourTypeLabel = (key) => t(key === 'panel' ? 'colour.typePanel' : (key === 'cladding' ? 'colour.typeCladding' : (key === 'fabric' ? 'colour.typeFabric' : 'colour.typeProfile')));

// كارت جاهزية التنفيذ: كل بند من بيانات الأمر نفسه، والرابط بيفتح نفس الأمر على الخطوة اللي بتقفل البند
function readinessCardHtml(r) {
  if (!r || !r.items.length) return '';
  const icon = { done: '✓', partial: '◐', missing: '✕' };
  const color = { done: '#1c7a4a', partial: '#b06a00', missing: '#b03030' };
  const detail = (it) => {
    const p = { ...it.params };
    if (p.list != null) p.list = String(p.list);
    for (const k of ['need', 'got', 'left']) if (p[k] != null) p[k] = arDigits(p[k]);
    if (p.date) p.date = arDate(p.date);
    return t(`ready.${it.key}.${it.state}`, p);
  };
  // اسم الزرار بيقول الفعل اللي هيتعمل، مش «كمّل» مكررة ست مرات
  const fixLabel = (it) => {
    const key = `ready.fix.${it.key}`;
    return hasKey(key) ? t(key) : t('ready.fix');
  };
  return `<div class="card" id="readyCard">
    <h2>${t('ready.title')}</h2>
    <div class="sum"><span>${r.ready ? t('ready.ready') : t('ready.open', { n: arDigits(r.open) })}</span><b>${t('ready.count', { done: arDigits(r.items.length - r.open), total: arDigits(r.items.length) })}</b></div>
    ${r.items.map((it) => `<div class="sum" data-ready="${esc(it.key)}" data-state="${esc(it.state)}" style="align-items:center">
      <span><b style="color:${color[it.state]}">${icon[it.state]}</b> ${t(`ready.${it.key}.label`)}<br><span class="muted" style="font-size:12px">${esc(detail(it))}</span></span>
      ${it.state === 'done' ? '' : `<a class="btn" href="${esc(it.href)}">${esc(fixLabel(it))}</a>`}
    </div>`).join('')}
  </div>`;
}

function viewOrder(id) {
  const o = state.orders.find((x) => x.id === id);
  if (!o) { location.hash = '#/orders'; return; }
  // المستند بيتعرض بعملته هو (المحفوظة وقت الإنشاء) — مش بعملة الورشة الحالية
  const egp = (n, c2) => egpIn(o, n, c2 === undefined ? getLang() : c2);
  // الفني وأمين المخزن بيفتحوا الأمر: مقاسات ومراحل بس، من غير أسعار
  const canSeeMoney = moneyVisible();
  const inv = state.invoices.find((i) => i.orderId === o.id);
  setHeader(t('ord.docTitle'), '#/orders');
  // سطر واحد، مش تنبيه كل مرة: التصميم اللي الأمر اتولد منه اتغيّر بعده.
  const srcDesign = o.designRef ? (state.designs || []).find((d) => d.id === o.designRef.designId) : null;
  const designNewer = !!(srcDesign && designIsNewerThanOrder(srcDesign, o)
    && o.designNoticeSeen !== designHash(srcDesign));
  const designDiff = designNewer && srcDesign ? designOrderDiff(o, srcDesign, state.settings || {}) : null;
  const designLine = designNewer
    ? `<div class="card" id="designNewer" style="border-color:#e8c9a0;background:#fff9f0">
        <div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div class="grow">${t('design.newerEdit')}</div>
        </div>
        <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">
          <button class="btn" type="button" id="designNewerDiff" style="flex:1;height:40px">${t('design.showDiff')}</button>
          <a class="btn" href="#/design/${esc(srcDesign.id)}" style="flex:1;height:40px;text-align:center">${t('design.open')}</a>
          <button class="btn" type="button" id="designApply" style="flex:1;height:40px">${t('design.apply')}</button>
          <button class="btn" type="button" id="designNewerHide" style="height:40px">${t('design.dismiss')}</button>
        </div>
        ${state.designDiffOpen === o.id && designDiff ? `<div style="margin-top:10px;border-top:1px solid #e8c9a0;padding-top:8px">
          <div class="sum"><span>${t('design.diffTotal')}</span><b>${designDiff.totalFrom != null ? egp(designDiff.totalFrom) : t('design.priceUnknown')} → ${designDiff.totalTo != null ? egp(designDiff.totalTo) : t('design.priceUnknown')}</b></div>
          ${designDiff.added.map((u) => `<div class="sum"><span>+ ${esc(systemName(u.system))} ${esc(u.size)}</span><span></span></div>`).join('')}
          ${designDiff.removed.map((u) => `<div class="sum"><span>− ${esc(systemName(u.system))} ${esc(u.size)}</span><span></span></div>`).join('')}
          ${designDiff.changed.map((c2) => `<div class="sum"><span>~ ${esc(systemName(c2.to.system))}</span><span>${esc(c2.from.size)} → ${esc(c2.to.size)}</span></div>`).join('')}
          ${designDiff.empty ? `<div class="muted">${t('design.diffNone')}</div>` : ''}
        </div>` : ''}
      </div>`
    : '';
  view().innerHTML = `
    ${designLine}
    <div class="card">
      <div class="name" style="font-size:17px;font-weight:700">${esc(o.customer.name || '—')}</div>
      <div class="muted">${esc(o.customer.phone || '')} ${o.customer.address ? '· ' + esc(o.customer.address) : ''}</div>
      <div class="muted">${esc(arDate(o.date))} · ${o.areaM2} م²</div>
      <div class="tabs" style="margin:10px 0 0">
        ${ORDER_STAGES.map((st) => `<button class="btn" data-status="${st.key}" aria-pressed="${stageOf(o) === st.key}">${st.name}</button>`).join('')}
      </div>
      ${nextStageOf(stageOf(o))
        ? `<button class="btn primary block" type="button" id="stageNext" style="margin-top:8px">${esc(t('ord.nextStage', { stage: stageNameOf(nextStageOf(stageOf(o))) }))}</button>`
        : `<div class="muted" style="margin-top:8px">${t('ord.stageDone')}</div>`}
      ${Array.isArray(o.stageHistory) && o.stageHistory.length
        ? `<div class="muted" style="font-size:12px;margin-top:6px">${esc(t('ord.stageHistory', { list: o.stageHistory.map((h) => stageNameOf(h.stage) + ' ' + String(h.at || '').slice(0, 10)).join(' · ') }))}</div>`
        : ''}
      <div class="muted" style="font-size:12px;margin-top:6px">${t('ord.snapshot')}</div>
    </div>
    ${readinessCardHtml((() => { try { return orderReadiness(o, { requests: state.purchaseRequests || [], deliveries: state.deliveries || [], settings: state.settings || {} }); } catch (e) { void e; return null; } })())}
    <a class="btn primary block" id="dwStart" href="#/order/${esc(o.id)}/design/wizard" style="margin-bottom:8px;text-align:center">${esc(t('dw.designBtn'))}</a>
    <div class="row" style="margin-bottom:8px">
      <a class="btn" href="#/order/${esc(o.id)}/agreement" style="flex:1">${t('ord.agreement')}${o.agreement && o.agreement.status === 'agreed' ? ' ✓' : ''}</a>
      <a class="btn" href="#/order/${esc(o.id)}/warranty" style="flex:1">${t('ord.warrantyCard')}</a>
      <a class="btn" href="#/order/${esc(o.id)}/cut" style="flex:1">${t('ord.cutList')}</a>
      <a class="btn" href="#/order/${esc(o.id)}/labels" style="flex:1">${t('ord.labels')}</a>
      <a class="btn" href="#/order/${esc(o.id)}/quote" style="flex:1">${t('ord.quote')}</a>
      <a class="btn" href="#/order/${esc(o.id)}/alternatives" style="flex:1">${t('ord.alternatives')}</a>
      <a class="btn" href="#/order/${esc(o.id)}/print/quote" style="flex:1">${t('ord.printedQuote')}</a>
      <a class="btn" href="#/order/${esc(o.id)}/print/workorder" style="flex:1">${t('ord.workOrder')}</a>
      <a class="btn" href="#/order/${esc(o.id)}/guide/cut" style="flex:1">${t('ord.guideSheet')}</a>
    </div>
    <div class="row" style="margin-bottom:8px;gap:6px;align-items:center">
      <button class="btn primary" type="button" id="orderThermal" style="flex:2;height:46px">${t('print.thermal')}</button>
      <select id="orderPaper" aria-label="${esc(t('print.paper'))}" style="flex:1;height:46px">
        ${PAPER_WIDTHS.map((mm) => `<option value="${mm}" ${paperMmOf(state.settings) === mm ? 'selected' : ''}>${arDigits(mm)} مم</option>`).join('')}
      </select>
    </div>
    <a class="btn block" href="#/order/${esc(o.id)}/materials" style="margin-bottom:8px">${t('ord.materialsReport')}</a>
    <a class="btn block" href="#/order/${esc(o.id)}/design" style="margin-bottom:8px">${t('ord.designRoom')}</a>
    ${(() => {
      const revs = revisionsOf(state.designLog || [], o.id);
      const chg = designChangedAfterApproval(state.designLog || [], o);
      const badge = chg.changed && !chg.noAgreement
        ? `<div class="sum" style="color:#b03030"><span>${t('ord.changedAfterApproval')}</span><b>${esc(chg.count)}</b></div>`
        : '';
      const head = `<div class="card">
        <h2>${t('ord.drawingVersion')}</h2>
        <p class="muted" style="margin:0 0 8px">${t('ord.drawingNote')}</p>
        <div class="sum"><span>${t('ord.versionsCount')}</span><b>${esc(revs.length)}</b></div>
        <div class="muted" style="font-size:12px">${t('ver.capNote', { n: arDigits(DESIGN_VERSION_CAP) })}</div>
        ${state.designPruned ? `<div class="sum" style="color:#b06a00"><span>${t('ver.pruned')}</span><b>${arDigits(state.designPruned)}</b></div>` : ''}
        ${badge}`;
      if (!revs.length) return head + `<p class="muted">${t('ord.noVersions')}</p></div>`;
      const opts = revs.map((r, i) => `<option value="${esc(r.id)}">${t('ord.versionNo', { n: arDigits(revs.length - i) })} · ${esc(String(r.at).slice(0, 16).replace('T', ' '))}</option>`).join('');
      const cmp = state.versionCompare && state.versionCompare.orderId === o.id ? state.versionCompare : null;
      return head + `<div class="row" style="gap:6px;align-items:flex-end;margin:8px 0">
          <div style="flex:1"><label>${t('ver.from')}</label><select id="verFrom">${opts}</select></div>
          <div style="flex:1"><label>${t('ver.to')}</label><select id="verTo">${opts}</select></div>
        </div>
        <button class="btn block" type="button" id="verCompare">${t('ver.compare')}</button>
        ${cmp ? `<div id="verDiff" style="margin-top:8px;border-top:1px solid var(--line);padding-top:8px">
          <div class="muted" style="font-size:12px">${esc(String(cmp.result.from.at).slice(0, 16).replace('T', ' '))} → ${esc(String(cmp.result.to.at).slice(0, 16).replace('T', ' '))}</div>
          ${cmp.result.diff.length ? cmp.result.diff.map((d) => `<div class="sum"><span>${esc(d.unitKey ? t('ver.unit', { u: d.unitKey }) + ' · ' : '')}${esc(d.label)}</span><span>${esc(String(d.from))} → ${esc(String(d.to))}</span></div>`).join('') : `<p class="muted">${t('ver.same')}</p>`}
        </div>` : ''}
        ${revs.map((r, i) => `<div class="item">
          <div class="grow">
            <div class="name">${t('ord.versionNo', { n: esc(revs.length - i) })} · ${esc(String(r.at).slice(0, 16).replace('T', ' '))}</div>
            <div class="sub">${esc(r.by)} · ${esc(r.summary)}</div>
          </div>
          <button class="btn" type="button" data-revrestore="${esc(r.id)}">${t('ord.restore')}</button>
        </div>`).join('')}
      </div>`;
    })()}
    ${(() => {
      // أرباح الأمر للمحاسب وصاحب الورشة بس — الفني وأمين المخزن دورهم «من غير فلوس»
      if (!canAccess(session.role, '/reports') || !hasPro(state.settings, 'profits')) return '';
      let p = null;
      try { p = orderCostOf(o); } catch (e) { void e; return ''; }
      if (!p) return '';
      const money = (v) => (v == null ? t('prof.unknown') : egp(v));
      const row = (label, v) => `<div class="sum"><span>${label}</span><span>${money(v)}</span></div>`;
      return `<div class="card" id="profitCard">
        <h2>${t('prof.title')}</h2>
        ${row(t('prof.sale'), p.sale)}
        ${p.returns ? row(t('prof.returns'), -p.returns) : ''}
        ${row(t('prof.net'), p.netSale)}
        ${row(t('prof.materials'), p.materials)}
        ${row(t('prof.fabrication'), p.fabrication)}
        ${row(t('prof.install'), p.install)}
        ${p.paint ? row(t('prof.paint'), p.paint) : ''}
        ${p.wages ? row(t('prof.wages'), p.wages) : ''}
        ${p.extras ? row(t('prof.extras'), p.extras) : ''}
        ${row(t('prof.cost'), p.costTotal)}
        <div class="sum"><span><b>${t('prof.profit')}</b></span><b>${p.known ? egp(p.profit) + (p.marginPct != null ? ' · ' + t('prof.margin', { n: arDigits(p.marginPct) + '٪' }) : '') : t('prof.unknown')}</b></div>
        ${p.known ? '' : `<p class="muted" style="font-size:12px">${p.saleKnown ? t('prof.why', { list: p.missing.slice(0, 3).join(' · ') }) : t('prof.noSale')}</p>`}
      </div>`;
    })()}
    ${(() => {
      const tot = orderTakeoff(o, state.settings);
      return `<div class="card">
        <h2>${t('ord.takeoff')}</h2>
        <div class="sum"><span>${t('ord.leaves')}</span><b>${tot.leaves}</b></div>
        <div class="sum"><span>${t('ord.drawers')}</span><b>${tot.drawers}</b></div>
        <div class="sum"><span>${t('ord.marble')}</span><b>${t('ord.metres', { n: tot.marbleM })}</b></div>
        <div class="sum"><span>${t('ord.appliances')}</span><b>${tot.appliances}</b></div>
        <div class="sum"><span>${t('ord.bars')}</span><b>${t('ord.barsCount', { n: tot.totals.bars })}${tot.totals.kg ? t('ord.kg', { n: tot.totals.kg }) : ''}</b></div>
        ${tot.barsByProfile.map((b) => `<div class="sum"><span>${esc(b.profileName || '')}${b.code ? ' (' + esc(b.code) + ')' : ''}${b.color ? ' · ' + esc(b.color) : ''}</span><span>${b.bars} عود</span></div>`).join('')}
        ${tot.notes.length ? `<div class="muted" style="font-size:12px;margin-top:6px">${tot.notes.map((n) => esc(n)).join(' · ')}</div>` : ''}
      </div>`;
    })()}
    <div id="sceneBox"></div>
    <div class="row no-print" style="gap:6px;margin:6px 0 0">
      <button class="btn" type="button" id="exportDesign" style="flex:1">${t('export.design')}</button>
    </div>
    <div class="card">
      <h2>${t('ord.unitsTitle')}</h2>
      ${o.lines.map((l) => {
        // بند سعره مش مسجل ماينفعش يتعرض صفر — الصفر الكاذب عيب ثقة
        const pv = Number(String(l.pricePerM2 == null ? '' : l.pricePerM2).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/,/g, ''));
        const noPrice = !Number.isFinite(pv) || pv <= 0;
        // الفني وأمين المخزن بيفتحوا الأمر، بس مش من حقهم يشوفوا سعر المتر ولا الإجمالي
        const price = canSeeMoney ? ` × ${noPrice ? t('ord.priceUnknown') : egp(l.pricePerM2)}` : '';
        return `<div class="sum" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)">
        <span>${esc(l.name)} ${esc(l.size)}${l.count > 1 ? ` · عدد ${l.count}` : ''}<br><span class="muted">${l.areaM2} م²${price}</span></span>
        ${canSeeMoney ? `<b>${noPrice ? t('ord.priceUnknown') : egp(l.total)}</b>` : ''}</div>`;
      }).join('')}
      ${canSeeMoney ? (o.extraLines || []).map((e) => `<div style="display:flex;justify-content:space-between;padding:6px 0"><span>${esc(e.name)}</span><b>${egp(e.amount)}</b></div>`).join('') : ''}
      ${!canSeeMoney ? `<p class="note" style="margin:8px 4px 0">${t('ord.moneyHidden')}</p>` : (() => {
        // المسودة: بنعرض المحسوب من بنودها مع وسم واضح، ومفيش صفر كاذب مكان رقم حقيقي
        const tv = orderDisplayTotal(o, () => computeOrder(draftFromOrder(o), state.settings));
        return `<div style="display:flex;justify-content:space-between;padding:10px 0 0;font-size:18px;font-weight:700"><span>الإجمالي</span><span>${tv.amount != null ? egp(tv.amount) : t('ord.notComputed')}</span></div>
        ${tv.draft ? `<div style="margin-top:6px"><span class="badge warn">${t('ord.draftBadge')}</span></div>` : ''}
        ${o.deposit && tv.amount != null ? `<div class="muted">عربون ${egp(o.deposit)} · الباقي ${egp(tv.amount - o.deposit)}</div>` : ''}`;
      })()}
      ${(() => { const ds = deliveryState(o); return ds.key === 'none' ? '' : `<div style="margin-top:8px"><span class="badge ${ds.key === 'late' ? 'warn' : ''}">${esc(ds.label)}</span>${o.deliveryTime ? `<span class="muted"> · ${esc(arTime(o.deliveryTime))}</span>` : ''}</div>`; })()}
    </div>
    ${(() => {
      const r = reservationsNow().rows.find((x) => x.orderId === o.id);
      if (!r) return '';
      // أمر مفيش له خطة قص: أرقامه مش معروفة، ومنعرضش أصفار مكانها
      if (r.known === false) {
        return `<div class="card"><h2>${t('res.title')}</h2>
          <div class="sum"><span>${t('res.need')}</span><span>${t('res.unknown')}</span></div>
          <div class="sum"><span>${t('res.reserved')}</span><span>${t('res.unknown')}</span></div>
          <div class="sum"><span>${t('res.short')}</span><span>${t('res.unknown')}</span></div>
          <p class="muted" style="font-size:12px">${t('res.unknownWhy')}</p>
          <a class="btn block" href="#/settings/profile-setup" style="margin-top:8px">${t('res.pickProfile')}</a>
        </div>`;
      }
      return `<div class="card"><h2>${t('res.title')}</h2>
        <div class="sum"><span>${t('res.need')}</span><span>${r.need} عود</span></div>
        <div class="sum"><span>${t('res.reserved')}</span><b>${r.reserved} عود</b></div>
        <div class="sum"><span>${t('res.short')}</span><span style="color:${r.short > 0 ? 'var(--accent)' : 'var(--ok)'}">${r.short > 0 ? r.short + ' عود' : t('res.ready')}</span></div>
        <a class="btn block" href="#/reservations" style="margin-top:8px">${t('res.open')}</a>
      </div>`;
    })()}
    ${moneyVisible() && canAccess(session.role, '/reports') && hasPro(state.settings, 'profits') ? profitCard(o) : ''}
    <div class="row" style="margin-bottom:8px">
      <a class="btn" href="#/sheet/${esc(o.id)}">ورقة العميل</a>
      <a class="btn" href="#/order/${esc(o.id)}/field">${t('field.title')}</a>
      <a class="btn" href="#/order/${esc(o.id)}/divisions">${t('div.title')}</a>
      <a class="btn" href="#/order/${esc(o.id)}/instalments">${t('inst.title')}</a>
      ${['owner', 'acc'].includes(session.role) ? `<a class="btn" href="#/order/${esc(o.id)}/edit">تعديل</a>` : ''}
    </div>
    ${videoSupported() && (o.units || []).length ? `<button class="btn block" id="videoBtn" style="margin-bottom:8px">فيديو للوحدة (٦ ثواني)</button>` : ''}
    ${!canAccess(session.role, '/invoice') ? '' : inv
      ? `<a class="btn primary block" href="#/invoice/${esc(inv.id)}">فاتورة رقم ${inv.number} — ${STATUS_LABEL[inv.status]}</a>`
      : (() => {
          const ready = invoiceReadiness(o);
          if (ready.ok) return `<button class="btn primary block" id="toInvoice">${t('inv.to')}</button>`;
          return `<button class="btn primary block" id="toInvoice" disabled aria-disabled="true">${t('inv.to')}</button>
            <p class="note" style="margin:6px 4px 0">${ready.why === 'no-total' ? t('inv.noTotal') : t('inv.already')}
            <a href="${esc(ready.fix)}">${ready.why === 'no-total' ? t('inv.fixPrice') : t('inv.openIt')}</a></p>`;
        })()}
    ${session.role === 'owner' ? '<button class="btn danger block" id="delOrder" style="margin-top:8px">حذف الأمر</button>' : ''}`;

  // رجوع لإصدار قديم من سجل التصميم

  const diffBtn = $('#designNewerDiff');
  if (diffBtn) diffBtn.onclick = () => { state.designDiffOpen = state.designDiffOpen === o.id ? null : o.id; viewOrder(o.id); };
  const applyBtn = $('#designApply');
  if (applyBtn) applyBtn.onclick = async () => {
    const d = o.designRef ? (state.designs || []).find((x) => x.id === o.designRef.designId) : null;
    if (!d) return;
    const draft = designDraftForOrder(d, state.settings || {});
    const c = computeOrder(draft, state.settings || {});
    if (c.error || !(c.lines || []).length) { toast(c.error || 'التصميم مش كامل'); return; }
    const next = {
      ...o, units: draft.units, extras: draft.extras || [], pricePerM2: draft.pricePerM2 == null ? null : draft.pricePerM2,
      lines: c.lines, itemsTotal: c.itemsTotal, extrasTotal: c.extrasTotal, total: c.total, areaM2: c.areaM2,
      designRef: { designId: d.id, hash: designHash(d) }, designNoticeSeen: null
    };
    try { await logDesignRevision(o, next, { kind: 'edit' }); } catch (err) { console.warn('design-apply', err); }
    try { await db.put('orders', next); } catch (err) { console.warn('design-apply-save', err); }
    const ix = state.orders.findIndex((x) => x.id === o.id);
    if (ix >= 0) state.orders[ix] = next;
    state.designDiffOpen = null;
    toast(t('design.applied'));
    viewOrder(o.id);
  };
  const hideNewer = $('#designNewerHide');
  if (hideNewer) hideNewer.onclick = async () => {
    const d = o.designRef ? (state.designs || []).find((x) => x.id === o.designRef.designId) : null;
    const next = { ...o, designNoticeSeen: d ? designHash(d) : '' };
    try { await db.put('orders', next); } catch (err) { console.warn('design-notice', err); }
    const ix = state.orders.findIndex((x) => x.id === o.id);
    if (ix >= 0) state.orders[ix] = next;
    viewOrder(o.id);
  };
  const verCompare = view().querySelector('#verCompare');
  if (verCompare) verCompare.onclick = () => {
    const a = (view().querySelector('#verFrom') || {}).value;
    const b2 = (view().querySelector('#verTo') || {}).value;
    const result = a && b2 ? compareRevisions(state.designLog || [], a, b2) : null;
    state.versionCompare = result ? { orderId: o.id, result } : null;
    viewOrder(o.id);
  };
  view().querySelectorAll('[data-revrestore]').forEach((b) => {
    b.onclick = async () => {
      const rev = revisionById(state.designLog || [], b.dataset.revrestore);
      if (!rev || !rev.snapshot) { toast('الإصدار ده مش فيه نسخة محفوظة'); return; }
      if (!await confirmSheet(`رجوع لإصدار ${String(rev.at).slice(0, 16).replace('T', ' ')}؟\nهيترجع الرسم (الوحدات والغرف) والفرق هيتسجل كإصدار جديد.`)) return;
      try {
        await logDesignRevision(o, { ...o, units: rev.snapshot.units || [], rooms: rev.snapshot.rooms || [], layout: rev.snapshot.layout }, { kind: 'restore' });
        const next = { ...o, units: rev.snapshot.units || [], rooms: rev.snapshot.rooms || [], layout: rev.snapshot.layout };
        await db.put('orders', next);
        const i = state.orders.findIndex((x) => x.id === o.id);
        if (i >= 0) state.orders[i] = next;
        toast('رجعت للنسخة القديمة');
        viewOrder(o.id);
      } catch (err) { toast('الرجوع مش اتعمل: ' + err.message); }
    };
  });
  const goStage = async (next) => {
    if (!next) return;
    const agreed = o.agreement && o.agreement.status === 'agreed';
    if ((next === 'making' || next === 'done') && !agreed) {
      toast(t('ord.needAgreement'));
      return;
    }
    Object.assign(o, moveOrderStage(o, next));
    await db.put('orders', o);
    viewOrder(o.id);
    toast(t('ord.stageToast', { stage: stageNameOf(o) }));
  };
  view().querySelectorAll('[data-status]').forEach((b) => {
    b.onclick = () => goStage(b.dataset.status);
  });
  const stageNext = $('#stageNext');
  if (stageNext) stageNext.onclick = () => goStage(nextStageOf(stageOf(o)));
  const thermal = $('#orderThermal');
  if (thermal) thermal.onclick = () => {
    const paper = $('#orderPaper');
    const paperMm = num(paper && paper.value) || paperMmOf(state.settings);
    printWorkOrderThermal(o, state.settings, { paperMm })
      .then(() => toast(t('print.sent')))
      .catch((e) => toast(printerError(e)));
  };
  const paperSel = $('#orderPaper');
  if (paperSel) paperSel.onchange = async () => {
    const mm = num(paperSel.value);
    state.settings = { ...state.settings, print: { ...(state.settings.print || {}), paperMm: mm } };
    await saveWorkshop();
    toast(t('print.paperSaved', { mm: arDigits(mm) }));
  };
  const toInv = $('#toInvoice');
  if (toInv) toInv.onclick = async () => {
    if (toInv.disabled) return;
    toInv.disabled = true;
    // الأمر ممكن يكون اتحوّل في ضغطة سابقة — بنتأكد قبل ما نعمل فاتورة تانية
    const already = state.invoices.find((i) => i.orderId === o.id);
    if (already) { toast('الأمر ليه فاتورة بالفعل'); location.hash = `#/invoice/${already.id}`; return; }
    try {
      const number = nextInvoiceNumber(state.invoices, state.counters.invoice);
      const invoice = { ...invoiceFromOrder(o, number, { customer: customerOf(o.customerId) || o.customer, settings: state.settings }), workshopId: wid() };
      invoice.currency = invoice.currency || moneyCurrency().code;
      await db.put('invoices', invoice);
      state.invoices.push(invoice);
      // العربون مستند دفعة حقيقي: من غيره بيدخل كشف الحساب ويغيب عن الخزنة
      const deposit = depositRecord(invoice, { accountId: defaultAccountId(state.settings), workshopId: wid(), amount: Number(o.deposit) || 0 });
      if (deposit) { await db.put('payments', deposit); state.payments.push(deposit); }
      state.counters.invoice = number;
      await db.put('settings', { key: 'counters', value: state.counters });
      o.invoiceId = invoice.id;
      await db.put('orders', o);
      toast('تم إنشاء الفاتورة ' + number);
      location.hash = `#/invoice/${invoice.id}`;
    } catch (err) { toast(err.message); toInv.disabled = false; }
  };
  const vb = $('#videoBtn');
  if (vb && !hasPro(state.settings, 'video')) {
    vb.onclick = () => { toast(t('pro.videoToast')); location.hash = '#/subscribe'; };
  }
  if (vb && hasPro(state.settings, 'video')) vb.onclick = async () => {
    vb.disabled = true; vb.textContent = 'بيسجل…';
    try { await shareUnitVideo(o.units[0], state.settings, { seconds: 6 }); toast('تم'); }
    catch (e) { toast(e.message || 'التسجيل مش متاح'); }
    vb.disabled = false; vb.textContent = 'فيديو للوحدة (٦ ثواني)';
  };
  // الزرار مش موجود لكل الأدوار (صاحب الورشة بس) — الشاشة ما تقعش لو مفيش
  const delBtn = $('#delOrder');
  if (delBtn) delBtn.onclick = async () => {
    // أمر عليه فاتورة ما يتحذفش: حذفه كان بيسيب الفاتورة والدفعة، والتكلفة تختفي من التقرير
    // والربح يتضخم ٧ أضعاف (٢٠,١٢٣ ج بدل ٢,٨٠٨)، والدفعة تتحول «تحصيل» ورصيد العميل بالسالب.
    const linkedInv = (state.invoices || []).filter((i) => i.orderId === o.id);
    const linkedPay = (state.payments || []).filter((p) => p.orderId === o.id);
    if (linkedInv.length || linkedPay.length) {
      toast(`الأمر عليه ${arDigits(linkedInv.length)} فاتورة و${arDigits(linkedPay.length)} دفعة — الغيهم الأول قبل الحذف`);
      return;
    }
    if (!await confirmSheet('تحذف أمر الشغل ده؟', { okText: 'احذف الأمر' })) return;
    await db.del('orders', o.id);
    state.orders = state.orders.filter((x) => x.id !== o.id);
    toast('اتحذف'); location.hash = '#/orders';
  };
  drawScenes($('#sceneBox'), o.units || [], state.settings, { big: true });
  // تصدير صورة التصميم للعميل (واتساب) — نفس المشهد اللي على الشاشة
  const expImg = $('#exportDesign');
  if (expImg) expImg.onclick = async () => {
    const url = orderImage(o.units || [], state.settings, 1400);
    if (!url) { toast(t('export.none')); return; }
    // الصورة بتتحفظ على الأمر نفسه: كانت بتتنزّل وتضيع، فماكانتش تطلع في عرض السعر
    try {
      const saved = orderImage(o.units || [], state.settings, 900) || url;
      const next = { ...o, design: { ...(o.design || {}), image: saved, imageAt: new Date().toISOString() } };
      await db.put('orders', next);
      state.orders = state.orders.map((x) => (x.id === o.id ? next : x));
      toast(t('ord.designSaved'));
    } catch (e) { void e; }
    const blob = await (await fetch(url)).blob();
    const name = `تصميم-${(o.customer && o.customer.name) || 'أمر'}-${o.id.split('-').pop()}.png`;
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      try { await navigator.share({ files: [file], title: name }); return; } catch (e) { void e; }
    }
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    toast(t('export.saved'));
  };
}

// ===== ورقة العميل =====
function viewSheet(id) {
  const o = state.orders.find((x) => x.id === id);
  if (!o) { location.hash = '#/orders'; return; }
  setHeader('ورقة العميل', `#/order/${o.id}`);
  view().innerHTML = `
    <div class="paper">
      <h2>${esc(state.settings.workshop.name || '')}</h2>
      <div class="muted" style="min-height:16px">${esc(state.settings.workshop.phone || '')}</div>
      <div class="muted" style="min-height:16px">${esc(state.settings.workshop.address || '')}</div>
      <div style="margin-top:8px">مقايسة · ${esc(arDate(o.date))}</div>
      <div>العميل: <b>${esc(o.customer.name || '—')}</b>${o.customer.phone ? ' · ' + esc(o.customer.phone) : ''}</div>
      ${o.design && o.design.image ? `<img src="${o.design.image}" alt="تصميم الغرفة" style="width:100%;max-height:360px;object-fit:contain;border-radius:10px;margin:8px 0;background:#f5f2ec;border:1px solid #e3ded4">` : ''}
      <div id="sheetScenes" class="row" style="margin-top:10px;${o.design && o.design.image ? 'display:none' : ''}"></div>
      <table>
        <thead><tr><th>البند</th><th>المقاس</th><th>م²</th><th>سعر المتر</th><th>الإجمالي</th></tr></thead>
        <tbody>
          ${o.lines.map((l) => `<tr><td>${esc(l.name)}${l.color ? `<br><span class="muted">${esc(l.color)}</span>` : ''}${l.colourRef && l.colourRef.code ? `<br><span class="muted"><bdi dir="ltr">${esc(l.colourRef.code)}</bdi></span>` : ''}</td><td>${esc(l.size)}${l.count > 1 ? ` · عدد ${l.count}` : ''}</td><td>${l.areaM2}</td><td>${egp(l.pricePerM2)}</td><td>${egp(l.total)}</td></tr>`).join('')}
          ${(o.extraLines || []).map((e) => `<tr><td>${esc(e.name)}</td><td>${e.qty > 1 ? e.qty + ' ' + esc(e.unit || '') : '—'}</td><td>—</td><td>—</td><td>${egp(e.amount)}</td></tr>`).join('')}
        </tbody>
      </table>
      <div class="sum"><span>إجمالي الشغل</span><span>${egp(o.itemsTotal)}</span></div>
      ${o.extrasTotal ? `<div class="sum"><span>مصاريف إضافية</span><span>${egp(o.extrasTotal)}</span></div>` : ''}
      ${Number(o.discountAmount) > 0 ? `<div class="sum"><span>${t('sheet.discount')}</span><span>− ${egp(o.discountAmount)}</span></div>` : ''}
      ${(() => {
        // الضريبة على العميل المسجل والورشة المسجلة بس — نفس قاعدة الفاتورة
        const tx = computeTax({ base: o.total, customer: customerOf(o.customerId) || o.customer || {}, settings: state.settings });
        return tx.applies
          ? `<div class="sum"><span>${t('sheet.tax', { n: arDigits(tx.rate) })}</span><span>${egp(tx.amount)}</span></div>
             <div class="sum big"><span>${t('sheet.totalWithTax')}</span><span>${egp(tx.total)}</span></div>`
          : `<div class="sum big"><span>الإجمالي</span><span>${egp(o.total)}</span></div>`;
      })()}
      ${o.deposit ? `<div class="sum"><span>العربون</span><span>${egp(o.deposit)}</span></div>
      <div class="sum"><span>الباقي</span><span>${egp(o.total - o.deposit)}</span></div>` : ''}
      ${o.deliveryDate ? `<div class="sum"><span>ميعاد التسليم</span><span>${esc(arDate(o.deliveryDate))}${o.deliveryTime ? ' · ' + esc(arTime(o.deliveryTime)) : ''}</span></div>` : ''}
      ${o.note ? `<p class="muted">${esc(o.note)}</p>` : ''}
      <div class="sig"><span>${t('inv.signShop')}: ....................</span><span>${t('inv.signCustomer')}: ....................</span></div>
    </div>
    <div class="need no-print" id="need" hidden></div>
    <div class="row no-print" style="margin-top:12px">
      <button class="btn primary" id="printBtn">طباعة / PDF</button>
      <button class="btn" id="shareBtn">مشاركة صورة</button>
    </div>`;
  $('#printBtn').onclick = () => window.print();
  $('#shareBtn').onclick = () => shareOrder(o);
  // نفس قايمة الناقص: ورقة العميل ما تطلعش وفيها سعر ناقص أو مقاس ناقص
  blockIfIncomplete(o, { editHash: `#/order/${o.id}/edit` });
  drawScenes($('#sheetScenes'), o.units || [], state.settings, {});
}

/**
 * ورقة العميل والفاتورة ما يطلعوش وفيهم حاجة ناقصة — نفس orderChecklist اللي في شاشة الأمر.
 * بيرجع البنود الناقصة (فاضية يعني تمام).
 */
function blockIfIncomplete(o, { editHash } = {}) {
  const box = $('#need');
  if (!box) return [];
  const items = orderChecklist(o, { priceLocked: !!o.priceLocked, missingPrices: o.missingPrices || [] });
  if (!items.length) { box.hidden = true; return []; }
  box.hidden = false;
  box.innerHTML = `<div class="need-head">مش هينفع تطبع أو تشارك قبل ما تخلّص الناقص ده</div>
    <div class="chips">${items.map((it) => `<button type="button" class="chip" data-fix="${esc(it.fix)}">${esc(it.label)}</button>`).join('')}</div>`;
  for (const id of ['printBtn', 'shareBtn']) {
    const b = $('#' + id);
    if (b) { b.disabled = true; b.title = 'فيه حاجة ناقصة'; }
  }
  box.onclick = (e) => {
    const b = e.target.closest('[data-fix]');
    if (!b) return;
    if (b.dataset.fix === 'settings') location.hash = '#/settings';
    else if (editHash) location.hash = editHash;
  };
  return items;
}

async function shareOrder(o) {
  try {
    await shareInvoiceImage({
      title: 'مقايسة', workshop: state.settings.workshop, date: arDate(o.date),
      customer: o.customer, lines: o.lines, extras: o.extraLines,
      total: o.total, deposit: o.deposit, units: o.units
    }, state.settings);
  } catch (e) { toast(e.message || 'المشاركة مش متاحة — استخدم الطباعة'); }
}





// ===== مطبخ سريع (بسيط): شكل المطبخ، وكل ضلع فيه درف فوق ودرف تحت، كل سطر عرض وارتفاع =====
function kitchenForm() {
  if (!state.kitchenForm || typeof state.kitchenForm !== 'object') state.kitchenForm = {};
  const f = state.kitchenForm;
  if (!KITCHEN_SHAPES.some((x) => x.key === f.shape)) f.shape = 'straight';
  if (!Array.isArray(f.runs)) {
    // ترحيل الفورم القديم: فوق وتحت على ضلع واحد
    f.runs = [{ upper: Array.isArray(f.upper) ? f.upper : [], lower: Array.isArray(f.lower) ? f.lower : [] }];
    delete f.upper;
    delete f.lower;
  }
  const need = runCountOfShape(f.shape);
  while (f.runs.length < need) f.runs.push({ upper: [], lower: [] });
  f.runs.forEach((run) => {
    if (!run || typeof run !== 'object') run = {};
    for (const key of ['upper', 'lower']) {
      if (!Array.isArray(run[key])) run[key] = [];
      if (!run[key].length) run[key] = [{ w: '', h: '' }];
    }
  });
  return f;
}

function kitchenInfoLine() {
  const S = state.settings || {};
  const price = Number((S.pricing || {}).kitchenPerM2) || 0;
  const profKey = (S.kitchen && S.kitchen.profile) || 'monia25';
  const prof = ((S.profileSystems || {})[profKey] || {}).name || 'مطابخ 2.5';
  // مفيش سعر متألّف: ورشة لسه ما سجلتش سعر المتر تشوف «مش متسجل» مش ٥,٥٠٠ من الكود
  return price > 0 ? `${prof} · ${egp(price)} للمتر` : `${prof} · ${t('price.notSet')}`;
}

const KS_BANDS = [
  { key: 'upper', label: 'درف فوق', short: 'فوق' },
  { key: 'lower', label: 'درف تحت', short: 'تحت' }
];

function kitchenRows(runIndex, bandKey, rows) {
  return rows.map((r, i) => `<div class="ks-row" style="display:flex;gap:8px;align-items:flex-end;padding:8px 0;border-bottom:1px solid var(--line)">
      <div style="flex:1">
        <label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">العرض (سم)</label>
        <input name="r${runIndex}-${bandKey}-w${i}" type="text" inputmode="decimal" min="20" step="0.5" value="${esc(r.w)}" style="width:100%;height:46px;font-size:17px">
      </div>
      <div style="flex:1">
        <label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">الارتفاع (سم)</label>
        <input name="r${runIndex}-${bandKey}-h${i}" type="text" inputmode="decimal" min="20" step="0.5" value="${esc(r.h)}" style="width:100%;height:46px;font-size:17px">
      </div>
      <button class="btn" type="button" data-del data-run="${runIndex}" data-band="${bandKey}" data-i="${i}" style="width:44px;height:46px;padding:0;font-size:20px;line-height:1;color:#b91c1c" aria-label="امسح السطر">×</button>
    </div>`).join('');
}

function viewKitchenSimple() {
  setHeader('مطبخ سريع', '#/');
  const f = kitchenForm();
  const runsMeta = runsOfShape(f.shape);
  const result = state.kitchenResult || null;
  view().innerHTML = `
    <form id="ksf">
      <div class="card">
        <h2>شكل المطبخ</h2>
        <div class="row" style="gap:8px">
          ${KITCHEN_SHAPES.map((x) => `<button type="button" class="btn ks-shape ${f.shape === x.key ? 'primary' : ''}" data-shape="${x.key}" style="flex:1;height:48px;font-size:16px">${x.label}</button>`).join('')}
        </div>
      </div>
      ${runsMeta.map((meta, ri) => `<div class="card" data-run-card="${ri}">
        <h2>${esc(meta.label)}</h2>
        ${KS_BANDS.map((band) => `<div style="margin-top:6px">
          <div class="muted" style="font-size:13px;margin:4px 0 2px">${band.label}</div>
          <div id="ks-${ri}-${band.key}">${kitchenRows(ri, band.key, f.runs[ri][band.key])}</div>
          <button class="btn" type="button" data-add data-run="${ri}" data-band="${band.key}" style="width:100%;margin-top:10px;height:44px">+ درفة ${band.short}</button>
        </div>`).join('')}
      </div>`).join('')}
      <button class="btn primary block" type="submit" style="height:52px;font-size:17px">احسب</button>
      <p class="muted" style="margin:8px 4px 0;font-size:12px;text-align:center">${esc(kitchenInfoLine())}</p>
    </form>
    ${result ? kitchenSimpleResult(result) : ''}
    <div style="text-align:center;margin:14px 0 4px">
      <a href="#/kitchen-quick" style="font-size:13px;color:var(--muted)">مطبخ بالتفصيل (قايمة درف وحشو)</a>
    </div>
    <div style="height:12px"></div>`;

  const form = $('#ksf');
  const collect = () => {
    const f2 = kitchenForm();
    const out = { shape: f2.shape, runs: [] };
    runsOfShape(f2.shape).forEach((meta, ri) => {
      const run = { upper: [], lower: [] };
      for (const band of KS_BANDS) {
        f2.runs[ri][band.key].forEach((_, i) => {
          const w = (form.querySelector(`[name=r${ri}-${band.key}-w${i}]`) || {}).value || '';
          const h = (form.querySelector(`[name=r${ri}-${band.key}-h${i}]`) || {}).value || '';
          run[band.key].push({ w: String(w), h: String(h) });
        });
      }
      out.runs.push(run);
    });
    return out;
  };
  document.querySelectorAll('[data-shape]').forEach((btn) => {
    btn.onclick = () => {
      const cur = collect();
      state.kitchenForm = { ...cur, shape: btn.dataset.shape };
      state.kitchenResult = null;
      viewKitchenSimple();
    };
  });
  document.querySelectorAll('[data-add]').forEach((btn) => {
    btn.onclick = () => {
      const cur = collect();
      cur.runs[Number(btn.dataset.run)][btn.dataset.band].push({ w: '', h: '' });
      state.kitchenForm = cur;
      viewKitchenSimple();
      const inputs = document.querySelectorAll(`#ks-${btn.dataset.run}-${btn.dataset.band} input`);
      if (inputs.length) inputs[inputs.length - 2].focus();
    };
  });
  document.querySelectorAll('[data-del]').forEach((btn) => {
    btn.onclick = () => {
      const cur = collect();
      const band = cur.runs[Number(btn.dataset.run)][btn.dataset.band];
      band.splice(Number(btn.dataset.i), 1);
      if (!band.length) band.push({ w: '', h: '' });
      state.kitchenForm = cur;
      viewKitchenSimple();
    };
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const cur = collect();
    state.kitchenForm = cur;
    // مفيش قيم افتراضية: الصف الفاضي بيتشال، والصف الناقص بيقول للمستخدم صراحةً
    let partial = false; let ready = 0;
    cur.runs.forEach((run) => ['upper', 'lower'].forEach((band) => (run[band] || []).forEach((r) => {
      const w = String(r.w || '').trim(), h = String(r.h || '').trim();
      if (!w && !h) return;
      if (!w || !h) { partial = true; return; }
      ready += 1;
    })));
    if (partial || !ready) { toast(t('ks.needSize')); return; }
    try {
      const S = state.settings || {};
      state.kitchenResult = quickUnits({
        shape: cur.shape,
        runs: cur.runs.map((run, ri) => ({
          key: runsMeta[ri].key,
          label: runsMeta[ri].label,
          upper: run.upper,
          lower: run.lower
        })),
        pricePerM2: Number((S.pricing || {}).kitchenPerM2) || null,
        fill: 'both'
      });
      viewKitchenSimple();
    } catch (err) { toast(err.message || 'راجع الأرقام'); }
  });
  const copy = $('#ksCopy');
  if (copy) copy.onclick = async () => {
    const text = kitchenSimpleText(state.kitchenResult);
    try { await navigator.clipboard.writeText(text); toast('النص اتنسخ'); } catch (e) { void e; toast('النسخ مش متاح'); }
  };
  const share = $('#ksShare');
  if (share) share.onclick = async () => {
    const text = kitchenSimpleText(state.kitchenResult);
    if (navigator.share) { try { await navigator.share({ text }); } catch (e) { void e; } }
    else { try { await navigator.clipboard.writeText(text); toast('النص اتنسخ'); } catch (e) { void e; toast('المشاركة مش متاحة'); } }
  };
  const toOrder = $('#ksToOrder');
  if (toOrder) toOrder.onclick = () => {
    const r = state.kitchenResult;
    if (!r) return;
    const specs = kitchenOrderSpecs(r);
    if (!specs.length) { toast(t('ord.noDoors')); return; }
    const S = state.settings || {};
    const profKey = (S.kitchen && S.kitchen.profile) || 'monia25';
    const units = specs.map((sp) => ({
      ...defaultUnit(S, 'kitchen'),
      widthCm: sp.w, heightCm: sp.h, count: 1, leaves: sp.doors,
      tier: sp.tier, wall: 1, kind: 'door', profileSystem: profKey
    }));
    // الأمر بياخد نسخته من الأرقام وقت التحويل، ومش بيرجع لشاشة المطبخ بعد كده
    state.draft = { ...emptyDraft(state.customers[0] || null, 'aluminium'), units };
    location.hash = '#/order/new';
  };
}

/** نص جاهز للواتساب من الشاشة البسيطة. */
function kitchenSimpleText(r) {
  if (!r) return '';
  const egpNum = (n) => `${Math.round(Number(n) || 0).toLocaleString('en-US')} ${moneyCurrency().ar}`;
  const lines = ['مطبخ سريع — قايمة القطع', ''];
  lines.push(`شكل المطبخ: ${r.shapeLabel}`);
  for (const run of r.runs) {
    if (!run.sections.some((s) => s.rows.length)) continue;
    lines.push('');
    lines.push(`${run.label} — ${run.lengthCm} سم:`);
    for (const sec of run.sections) {
      if (!sec.rows.length) continue;
      lines.push(` ${sec.label}:`);
      for (const row of sec.rows) {
        lines.push(`  • ${row.w}×${row.h} سم${row.doors === 2 ? ' (درفتين)' : ''}`);
        for (const p of row.pieces) {
          const parts = [`قايم ${p.jambMm} مم ×${p.jambCount}`, `عارضة ${p.railMm} مم ×${p.railCount}`];
          if (p.cladCount) parts.push(`كلادينج ${p.cladWMm}×${p.cladHMm} مم`);
          if (p.glassCount) parts.push(`زجاج ${p.glassWMm}×${p.glassHMm} مم`);
          lines.push(`    ${parts.join(' · ')}`);
        }
      }
      lines.push(`  ${sec.label}: ${sec.totals.doors} درفة · قايم ${sec.totals.jambM} م · عارضة ${sec.totals.railM} م`);
    }
    lines.push(` ${run.label}: ${run.totals.doors} درفة · قايم ${run.totals.jambM} م · عارضة ${run.totals.railM} م`);
  }
  lines.push('');
  lines.push(`عدد الدرف: ${r.totals.doors} · القايم ${r.totals.jambM} م · العارضة ${r.totals.railM} م`);
  if (r.totals.cladM2) lines.push(`مساحة الكلادينج ${r.totals.cladM2} م²`);
  if (r.totals.glassM2) lines.push(`مساحة الزجاج ${r.totals.glassM2} م²`);
  lines.push(`المساحة ${r.totals.areaM2} م²`);
  if (r.cost != null) lines.push(`التكلفة: ${r.totals.areaM2} م² × ${egpNum(r.pricePerM2)} = ${egpNum(r.cost)}`);
  return lines.join('\n');
}

/**
 * رسم المطبخ من فوق (plan) زي الرسمة اللي مينا وافق عليها:
 * كل ضلع شريط عمقه ٦٠ سم، مقسوم خلية لكل درفة بعرضها الحقيقي، والخلية مكتوب عليها
 * عرض الدرفة × ارتفاعها. L = ضلع أفقي + رجوع على اليمين لفوق، U = رجوعين، مستقيم = ضلع واحد.
 * فوق وتحت بيتفصلوا في الكروت، والرسم شريط واحد لكل ضلع (درف تحت، ولو مفيش ففوق).
 */
function kitchenSimpleDrawing(r) {
  const DEPTH_CM = 60;
  const runsIn = r.runs || [];
  // الرسم شريط واحد لكل ضلع: بناخد أطول شريط (فوق أو تحت)، ولو الاتنين زي بعض ناخد تحت
  const bandOf = (run) => {
    const len = (s) => s.rows.reduce((a, row) => a + row.pieces.reduce((x, p) => x + p.doorW, 0), 0);
    const filled = run.sections.filter((s) => s.rows.length);
    if (!filled.length) return null;
    return filled.slice().sort((a, b) => len(b) - len(a))[0];
  };
  const plans = runsIn.map((run) => {
    const band = bandOf(run);
    const pieces = band ? band.rows.flatMap((row) => row.pieces) : [];
    return {
      label: run.label,
      band: band ? band.key : '',
      pieces,
      len: pieces.reduce((a, p) => a + p.doorW, 0)
    };
  }).filter((x) => x.len > 0);
  if (!plans.length) return '';

  const main = plans[0];
  const right = plans.length > 1 ? plans[1] : null; // الرجوع اليمين (L و U)
  const left = plans.length > 2 ? plans[2] : null; // الرجوع الشمال (U بس)
  const leftLen = left ? left.len : 0;
  const rightLen = right ? right.len : 0;
  const bboxW = Math.max(main.len, DEPTH_CM);
  const bboxH = DEPTH_CM + Math.max(leftLen, rightLen);
  const gutter = left ? 40 : 10; // مساحة لاسم الرجوع الشمال (مكتوب بالطول)
  const rightRoom = (right && plans.length > 2) ? 104 : 10; // اسم الرجوع اليمين برّه في حالة U
  const W = 340;
  const maxH = 270;
  const s = Math.max(0.5, Math.min((W - gutter - rightRoom) / bboxW, maxH / bboxH, 2.6));
  const drawW = gutter + bboxW * s + rightRoom;
  const offsetX = Math.max(0, (W - drawW) / 2);

  const top = 10;
  const baseY = top + Math.max(leftLen, rightLen) * s; // أعلى الضلع الأفقي (الرجوع بيطلع لفوق منه)
  const depthPx = DEPTH_CM * s;
  const x0 = gutter + offsetX;

  const cellText = (cx, cy, p, vertical, room) => {
    if (room < 22) return '';
    const fs = Math.max(6.5, Math.min(9, room / 4.6));
    const w = arDigits(p.doorW);
    const h = arDigits(p.doorH);
    return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${vertical ? 90 : 0})" text-anchor="middle" fill="#0f4c5c" font-weight="600">
      <text y="${(-fs * 0.35).toFixed(1)}" font-size="${fs.toFixed(1)}">${w}</text>
      <text y="${(fs * 0.95).toFixed(1)}" font-size="${(fs * 0.9).toFixed(1)}">${h}</text>
    </g>`;
  };
  const rect = (x, y, w, h, fill = '#e8f1f2') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" stroke="#0f4c5c" stroke-width="0.9"/>`;

  let cells = '';
  // الضلع الأفقي
  let cxPos = x0;
  for (const p of main.pieces) {
    const w = p.doorW * s;
    cells += rect(cxPos, baseY, w, depthPx) + cellText(cxPos + w / 2, baseY + depthPx / 2, p, false, w);
    cxPos += w;
  }
  // الرجوع الشمال: من عند التقاطع لفوق
  if (left) {
    let yPos = baseY;
    for (const p of left.pieces) {
      const h = p.doorW * s;
      cells += rect(x0, yPos - h, depthPx, h) + cellText(x0 + depthPx / 2, yPos - h / 2, p, true, h);
      yPos -= h;
    }
  }
  // الرجوع اليمين: من عند التقاطع لفوق
  const rightX = x0 + main.len * s - depthPx;
  if (right) {
    let yPos = baseY;
    for (const p of right.pieces) {
      const h = p.doorW * s;
      cells += rect(rightX, yPos - h, depthPx, h) + cellText(rightX + depthPx / 2, yPos - h / 2, p, true, h);
      yPos -= h;
    }
  }

  // خطوط الحيطة (الحدود الخارجية أتخن)
  const outline = [
    `M${x0},${baseY} L${(x0 + main.len * s).toFixed(1)},${baseY}`,
    `M${x0},${baseY} L${x0},${(baseY + depthPx).toFixed(1)} L${(x0 + main.len * s).toFixed(1)},${(baseY + depthPx).toFixed(1)} L${(x0 + main.len * s).toFixed(1)},${baseY}`
  ];
  if (left) outline.push(`M${x0},${baseY} L${x0},${(baseY - leftLen * s).toFixed(1)} L${(x0 + depthPx).toFixed(1)},${(baseY - leftLen * s).toFixed(1)} L${(x0 + depthPx).toFixed(1)},${baseY}`);
  if (right) outline.push(`M${rightX.toFixed(1)},${baseY} L${rightX.toFixed(1)},${(baseY - rightLen * s).toFixed(1)} L${(rightX + depthPx).toFixed(1)},${(baseY - rightLen * s).toFixed(1)} L${(rightX + depthPx).toFixed(1)},${baseY}`);

  const labels = [];
  labels.push(`<text x="${(x0 + (main.len * s) / 2).toFixed(1)}" y="${(baseY + depthPx + 14).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="600" fill="#0f4c5c">${esc(main.label)} ${arDigits(Math.round(main.len * 100) / 100)} سم</text>`);
  if (left) labels.push(`<text transform="translate(${(x0 - 8).toFixed(1)},${(baseY - (leftLen * s) / 2).toFixed(1)}) rotate(-90)" text-anchor="middle" font-size="9.5" font-weight="600" fill="#0f4c5c">${esc(left.label)} ${arDigits(Math.round(left.len * 100) / 100)} سم</text>`);
  if (right) {
    const labelRight = plans.length > 2;
    const lx = labelRight ? (rightX + depthPx + 8) : (rightX - 8);
    labels.push(`<text x="${lx.toFixed(1)}" y="${(baseY - (rightLen * s) / 2).toFixed(1)}" text-anchor="${labelRight ? 'start' : 'end'}" dominant-baseline="central" font-size="9.5" font-weight="600" fill="#0f4c5c">${esc(right.label)} ${arDigits(Math.round(right.len * 100) / 100)} سم</text>`);
  }

  const width = W;
  const height = Math.ceil(baseY + depthPx + 22);
  return `<div class="card">
      <h2>رسم المطبخ من فوق — ${esc(r.shapeLabel)}</h2>
      <svg viewBox="0 0 ${width} ${height}" width="100%" style="direction:ltr;background:#fff" role="img" aria-label="رسم المطبخ">${cells}<path d="${outline.join(' ')}" stroke="#0f4c5c" stroke-width="1.9" fill="none" stroke-linejoin="round"/>${labels.join('')}</svg>
      <p class="muted" style="margin:6px 4px 0;font-size:12px">المقاسات سم (العرض فوق الارتفاع) · عمق الضلع ٦٠ سم · تفاصيل فوق وتحت في الكروت.</p>
    </div>`;
}

function kitchenSimpleResult(r) {
  return `
    ${r.runs.filter((run) => run.sections.some((sec) => sec.rows.length)).map((run) => `<div class="card" data-run-result="${run.key}">
      <h2>${esc(run.label)} — ${arDigits(run.lengthCm)} سم</h2>
      ${run.sections.filter((sec) => sec.rows.length).map((sec) => `<div style="margin-bottom:10px">
        <div class="muted" style="font-size:13px;margin:2px 0 4px">${esc(sec.label)}</div>
        ${sec.rows.map((row) => `<div style="padding:8px 0;border-bottom:1px solid var(--line)">
          <div style="display:flex;justify-content:space-between"><b>${arDigits(row.w)} × ${arDigits(row.h)} سم</b>${row.doors === 2 ? `<span class="muted" style="font-size:12px">درفتين · عرض الدرفة ${arDigits(row.doorW)} سم</span>` : ''}</div>
          ${row.pieces.map((p) => `<div style="margin-top:6px;padding:6px 8px;background:#f7f9f9;border-radius:8px">
            ${qkLine('قايم', arDigits(p.jambCount), arDigits(p.jambMm), 'مم')}
            ${qkLine('عارضة', arDigits(p.railCount), arDigits(p.railMm), 'مم')}
            ${p.cladCount ? qkLine('كلادينج ٢ مم', arDigits(p.cladCount), `${arDigits(p.cladWMm)} × ${arDigits(p.cladHMm)}`, 'مم') : ''}
            ${p.glassCount ? qkLine('زجاج', arDigits(p.glassCount), `${arDigits(p.glassWMm)} × ${arDigits(p.glassHMm)}`, 'مم') : ''}
          </div>`).join('')}
        </div>`).join('')}
        <div class="sum"><span>عدد الدرف</span><b>${arDigits(sec.totals.doors)}</b></div>
        <div class="sum"><span>إجمالي القايم</span><span><bdi dir="ltr">${arDigits(sec.totals.jambM)}</bdi> م</span></div>
        <div class="sum"><span>إجمالي العارضة</span><span><bdi dir="ltr">${arDigits(sec.totals.railM)}</bdi> م</span></div>
        ${sec.totals.cladM2 ? `<div class="sum"><span>مساحة الكلادينج</span><span><bdi dir="ltr">${arDigits(sec.totals.cladM2)}</bdi> م²</span></div>` : ''}
        ${sec.totals.glassM2 ? `<div class="sum"><span>مساحة الزجاج</span><span><bdi dir="ltr">${arDigits(sec.totals.glassM2)}</bdi> م²</span></div>` : ''}
      </div>`).join('')}
    </div>`).join('')}
    ${kitchenSimpleDrawing(r)}
    <div class="card" id="ksResult">
      <h2>الإجمالي</h2>
      <div class="sum"><span>عدد الدرف كله</span><b id="ksDoors">${arDigits(r.totals.doors)}</b></div>
      <div class="sum"><span>إجمالي القايم</span><span><bdi dir="ltr">${arDigits(r.totals.jambM)}</bdi> م</span></div>
      <div class="sum"><span>إجمالي العارضة</span><span><bdi dir="ltr">${arDigits(r.totals.railM)}</bdi> م</span></div>
      ${r.totals.cladM2 ? `<div class="sum"><span>مساحة الكلادينج</span><span><bdi dir="ltr">${arDigits(r.totals.cladM2)}</bdi> م²</span></div>` : ''}
      ${r.totals.glassM2 ? `<div class="sum"><span>مساحة الزجاج</span><span><bdi dir="ltr">${arDigits(r.totals.glassM2)}</bdi> م²</span></div>` : ''}
      <div class="sum"><span>مساحة الدرف</span><span><bdi dir="ltr">${arDigits(r.totals.areaM2)}</bdi> م²</span></div>
      <div class="sum"><span>سعر المتر</span><span>${egp(r.pricePerM2)}</span></div>
      ${r.cost != null ? `<div class="sum"><span>التكلفة</span><b id="ksCost">${egp(r.cost)}</b></div>` : ''}
      ${(r.warnings || []).map((w) => `<p class="muted" style="color:#b45309;font-size:12px;margin:4px">${esc(w)}</p>`).join('')}
      <div class="row" style="margin-top:10px">
        <button class="btn" type="button" id="ksCopy" style="flex:1">انسخ القايمة</button>
        <button class="btn primary" type="button" id="ksShare" style="flex:1">شارك</button>
      </div>
      <button class="btn primary block" type="button" id="ksToOrder" style="margin-top:8px;height:48px">${t('ord.toWorkOrder')}</button>
    </div>`;
}

// ===== مطبخ سريع: شكل المطبخ + درف فوق + درف تحت، أو الطول ÷ عرض الدرفة =====
function viewQuickKitchen() {
  // شاشتين مختلفتين بنفس الاسم كان بيضلّل: دي إدخال تفصيلي بالقايمة، والتانية مطبخ سريع بالدرفة
  setHeader('مطبخ بالتفصيل', '#/kitchen-simple');
  const S = state.settings || {};
  const saved = state.quickKitchen || {};
  const mode = saved.mode || 'kitchen';
  const shape = saved.shape || 'straight';
  const price = Number((S.pricing || {}).kitchenPerM2) > 0 ? Number(S.pricing.kitchenPerM2) : 0;
  const result = state.quickResult || null;
  const shapes = KITCHEN_SHAPES.map((x) => `<option value="${x.key}" ${shape === x.key ? 'selected' : ''}>${x.label}</option>`).join('');
  view().innerHTML = `
    <form id="qkf">
      <div class="card">
        <h2>طريقة الإدخال</h2>
        <div class="field"><select name="mode" id="qkMode">
          <option value="kitchen" ${mode === 'kitchen' ? 'selected' : ''}>مطبخ كامل — درف فوق ودرف تحت</option>
          <option value="run" ${mode === 'run' ? 'selected' : ''}>الطول ÷ عرض الدرفة</option>
        </select></div>
      </div>
      <div class="card">
        <h2>الحشو</h2>
        <div class="field"><select name="fill" id="qkFill">
          ${FILLS.map((f) => `<option value="${f.key}" ${(saved.fill || 'glass') === f.key ? 'selected' : ''}>${f.label}</option>`).join('')}
        </select></div>
      </div>
      <div id="qkKitchenBox" ${mode === 'kitchen' ? '' : 'hidden'}>
        <div class="card">
          <h2>شكل المطبخ</h2>
          <div class="field"><select name="shape" id="qkShape">${shapes}</select></div>
        </div>
        <div class="card">
          <h2>الدرف — فوق</h2>
          <div class="field"><label>سطر لكل درفة: العرض والارتفاع (سم)</label>
            <textarea name="upperText" rows="4" dir="ltr" autocapitalize="off" autocorrect="off" spellcheck="false" style="text-align:right" placeholder="48 68&#10;48 68">${esc(saved.upperText != null ? saved.upperText : '')}</textarea></div>
          <p class="muted" style="margin:0 4px" id="qkUpperCount">عدد درف فوق = عدد السطور.</p>
        </div>
        <div class="card">
          <h2>الدرف — تحت</h2>
          <div class="field"><label>سطر لكل درفة: العرض والارتفاع (سم)</label>
            <textarea name="lowerText" rows="4" dir="ltr" autocapitalize="off" autocorrect="off" spellcheck="false" style="text-align:right" placeholder="45 88&#10;45 88">${esc(saved.lowerText != null ? saved.lowerText : '')}</textarea></div>
          <p class="muted" style="margin:0 4px" id="qkLowerCount">عدد درف تحت = عدد السطور.</p>
        </div>
        <p class="muted" style="margin:0 12px 10px;font-size:12px">اكتب عرض الدرفة نفسها (بعد خصم القطاع) وارتفاعها.</p>
      </div>
      <div class="card" id="qkRunCard" ${mode === 'run' ? '' : 'hidden'}>
        <h2>الطول والارتفاع</h2>
        <div class="field"><label>الطول (سم)</label>
          <input name="lengthCm" type="text" inputmode="decimal" placeholder="385" value="${esc(saved.lengthCm != null ? saved.lengthCm : '')}"></div>
        <div class="field"><label>عرض الدرفة المطلوب (سم)</label>
          <input name="doorWidthCm" type="text" inputmode="decimal" placeholder="50" value="${esc(saved.doorWidthCm != null ? saved.doorWidthCm : '')}"></div>
        <div class="field"><label>الارتفاع (سم) — الدرفة = الارتفاع − ٢</label>
          <input name="heightCm" type="text" inputmode="decimal" placeholder="70 للعلوي · 90 للسفلي" value="${esc(saved.heightCm != null ? saved.heightCm : '')}"></div>
        <div class="field"><label>وحدات زيادة في وسط الطول (عرض كل واحدة، اختياري)</label>
          <input name="extrasText" inputmode="numeric" dir="ltr" placeholder="مثال: 70 45" value="${esc(saved.extrasText != null ? saved.extrasText : '')}"></div>
      </div>
      <div class="card">
        <h2>سعر المتر المربع</h2>
        <div class="field"><label>سعر المتر (شامل كل حاجة)</label><input name="pricePerM2" type="text" inputmode="decimal" min="0" step="50" value="${esc(price)}"></div>
        <p class="muted" style="margin:0 4px">بيتحفظ في الإعدادات ويستخدم بعد كده في كل مطبخ سريع.</p>
      </div>
      <button class="btn primary block" type="submit">احسب واعرض</button>
    </form>
    ${result ? quickKitchenResultCard(result) : ''}
    <div style="height:12px"></div>`;

  const form = $('#qkf');
  const modeSel = $('#qkMode');
  const countLines = (name, boxId, word) => {
    const el = form.querySelector(`[name=${name}]`);
    const box = $(boxId);
    if (!el || !box) return;
    const n = String(el.value || '').split(/\n+/).filter((l) => l.trim()).length;
    box.textContent = n ? `عدد درف ${word}: ${arDigits(n)}` : `عدد درف ${word} = عدد السطور.`;
  };
  modeSel.onchange = () => {
    const m = modeSel.value;
    $('#qkKitchenBox').hidden = m !== 'kitchen';
    $('#qkRunCard').hidden = m !== 'run';
  };
  const upper = form.querySelector('[name=upperText]');
  const lower = form.querySelector('[name=lowerText]');
  if (upper) upper.oninput = () => countLines('upperText', '#qkUpperCount', 'فوق');
  if (lower) lower.oninput = () => countLines('lowerText', '#qkLowerCount', 'تحت');
  countLines('upperText', '#qkUpperCount', 'فوق');
  countLines('lowerText', '#qkLowerCount', 'تحت');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const input = {
      mode: String(f.get('mode') || 'kitchen'),
      shape: String(f.get('shape') || 'straight'),
      fill: String(f.get('fill') || 'glass'),
      upperText: String(f.get('upperText') || ''),
      lowerText: String(f.get('lowerText') || ''),
      lengthCm: String(f.get('lengthCm') || ''),
      doorWidthCm: String(f.get('doorWidthCm') || ''),
      heightCm: String(f.get('heightCm') || ''),
      extrasText: String(f.get('extrasText') || ''),
      pricePerM2: String(f.get('pricePerM2') || '')
    };
    try {
      state.quickResult = input.mode === 'kitchen' ? quickKitchen(input) : quickRun(input);
      state.quickKitchen = { ...input };
      const priceNum = state.quickResult.pricePerM2 || 0;
      if (priceNum > 0 && priceNum !== Number((S.pricing || {}).kitchenPerM2)) {
        state.settings.pricing = { ...(S.pricing || {}), kitchenPerM2: priceNum };
        await saveWorkshop();
      }
      viewQuickKitchen();
    } catch (err) { toast(err.message || 'راجع الأرقام'); }
  });
  const copy = $('#qkCopy');
  if (copy) copy.onclick = async () => {
    const text = quickText(state.quickResult, { title: 'مطبخ بالتفصيل' });
    try { await navigator.clipboard.writeText(text); toast('النص اتنسخ'); }
    catch (e) { void e; toast('النسخ مش متاح — استخدم المشاركة'); }
  };
  const share = $('#qkShare');
  if (share) share.onclick = async () => {
    const text = quickText(state.quickResult, { title: 'مطبخ بالتفصيل' });
    if (navigator.share) { try { await navigator.share({ text }); } catch (e) { void e; } }
    else { try { await navigator.clipboard.writeText(text); toast('النص اتنسخ'); } catch (e) { void e; toast('المشاركة مش متاحة'); } }
  };
}

const qkLine = (label, qty, size, unit) => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:14px;padding:2px 0">
        <span class="muted">${label}</span>
        <span><bdi dir="ltr">${qty} × ${size}</bdi> ${unit}</span>
      </div>`;

const qkDoorRows = (pieces) => pieces.map((p, i) => `<div style="border-bottom:1px solid var(--line);padding:8px 0">
        <div style="display:flex;justify-content:space-between"><b>درفة ${arDigits(i + 1)}</b><b><bdi dir="ltr">${p.w} × ${p.h}</bdi> سم</b></div>
        ${qkLine('قايم', arDigits(p.jambCount), arDigits(p.jambMm), 'مم')}
        ${qkLine('عارضة', arDigits(p.railCount), arDigits(p.railMm), 'مم')}
        ${p.glassCount ? qkLine('زجاج', arDigits(p.glassCount), `${arDigits(p.glassWMm)} × ${arDigits(p.glassHMm)}`, 'مم') : ''}
        ${p.cladCount ? qkLine('كلادينج', arDigits(p.cladCount), `${arDigits(p.cladWMm)} × ${arDigits(p.cladHMm)}`, 'مم') : ''}
      </div>`).join('');

const qkGroupTotals = (t) => `
      <div class="sum"><span>إجمالي القايم</span><span><bdi dir="ltr">${arDigits(t.jambM)}</bdi> م</span></div>
      <div class="sum"><span>إجمالي العارضة</span><span><bdi dir="ltr">${arDigits(t.railM)}</bdi> م</span></div>
      ${t.glassM2 ? `<div class="sum"><span>مساحة الزجاج</span><span><bdi dir="ltr">${arDigits(t.glassM2)}</bdi> م²</span></div>` : ''}
      ${t.cladM2 ? `<div class="sum"><span>مساحة الكلادينج</span><span><bdi dir="ltr">${arDigits(t.cladM2)}</bdi> م²</span></div>` : ''}
      <div class="sum"><span>مساحة الدرف</span><b><bdi dir="ltr">${arDigits(t.areaM2)}</bdi> م²</b></div>`;

/** كارت النتيجة: الأرقام اللي البرنامج حسبها الأول، وبعدها القطع والتكلفة. */
function quickKitchenResultCard(r) {
  if (r.mode === 'kitchen') {
    return `
      <div class="card" id="qkResult">
        <h2>الأرقام المحسوبة — راجعها قبل الحفظ</h2>
        <div class="sum"><span>شكل المطبخ</span><b id="qkShapeOut">${esc(r.shapeLabel)}</b></div>
        <div class="sum"><span>الحشو</span><b id="qkFillOut">${esc(r.fillLabel || 'زجاج')}</b></div>
        <div class="sum"><span>عدد الدرف كله</span><b id="qkDoors">${arDigits(r.totals.doors)}</b></div>
        ${r.groups.map((g) => `<div class="sum"><span>${g.label}</span><span>${arDigits(g.totals.doors)} درفة</span></div>`).join('')}
        <p class="muted" style="font-size:12px;margin:6px 4px 0">مش عاجبك التقسيم؟ عدّل المدخلات واضغط احسب تاني.</p>
      </div>
      ${r.groups.map((g) => `<div class="card" data-group="${g.key}">
        <h2>القطع — ${g.label}</h2>
        ${qkDoorRows(g.pieces)}
        ${qkGroupTotals(g.totals)}
      </div>`).join('')}
      <div class="card">
        <h2>التكلفة</h2>
        <div class="sum"><span>إجمالي القايم</span><span><bdi dir="ltr">${arDigits(r.totals.jambM)}</bdi> م</span></div>
        <div class="sum"><span>إجمالي العارضة</span><span><bdi dir="ltr">${arDigits(r.totals.railM)}</bdi> م</span></div>
        ${r.totals.glassM2 ? `<div class="sum"><span>مساحة الزجاج</span><span><bdi dir="ltr">${arDigits(r.totals.glassM2)}</bdi> م²</span></div>` : ''}
        ${r.totals.cladM2 ? `<div class="sum"><span>مساحة الكلادينج</span><span><bdi dir="ltr">${arDigits(r.totals.cladM2)}</bdi> م²</span></div>` : ''}
        <div class="sum"><span>مساحة الدرف فوق وتحت</span><b><bdi dir="ltr">${arDigits(r.totals.areaM2)}</bdi> م²</b></div>
        <div class="sum"><span>سعر المتر</span><span>${egp(r.pricePerM2)}</span></div>
        ${r.cost != null ? `<div class="sum"><span>التكلفة الإجمالية</span><b id="qkCost">${egp(r.cost)}</b></div>` : ''}
        ${(r.warnings || []).map((w) => `<p class="muted" style="color:#b45309;font-size:12px;margin:4px">${esc(w)}</p>`).join('')}
        <div class="row" style="margin-top:10px">
          <button class="btn" type="button" id="qkCopy" style="flex:1">انسخ القايمة</button>
          <button class="btn primary" type="button" id="qkShare" style="flex:1">شارك</button>
        </div>
      </div>`;
  }
  const rowsHtml = r.mode === 'doors'
    ? qkDoorRows(r.pieces)
    : `<div class="sum"><span>الطول × الارتفاع</span><span><bdi dir="ltr">${r.lengthCm} × ${r.heightCm}</bdi> سم${r.extrasTotal ? ` · زيادة <bdi dir="ltr">${r.extrasTotal}</bdi> سم` : ''}</span></div>
       <div class="sum"><span>خصم القطاع من العرض</span><span><bdi dir="ltr">${arDigits(r.widthDeductionCm)}</bdi> سم</span></div>
       <div class="sum"><span>العرض بعد الخصم</span><span><bdi dir="ltr">${arDigits(r.widthAfterDeductionCm)}</bdi> سم</span></div>
       <div style="padding-top:6px">
       ${qkLine('قايم الدرفة', arDigits(r.pieces.jambCount), arDigits(r.pieces.jambMm), 'مم')}
       ${qkLine('عارضة الدرفة', arDigits(r.pieces.railCount), arDigits(r.pieces.railMm), 'مم')}
       ${r.pieces.glassCount ? qkLine('زجاج', arDigits(r.pieces.glassCount), `${arDigits(r.pieces.glassWMm)} × ${arDigits(r.pieces.glassHMm)}`, 'مم') : ''}
       ${r.pieces.cladCount ? qkLine('كلادينج', arDigits(r.pieces.cladCount), `${arDigits(r.pieces.cladWMm)} × ${arDigits(r.pieces.cladHMm)}`, 'مم') : ''}
       </div>`;
  return `
    <div class="card" id="qkResult">
      <h2>الأرقام المحسوبة — راجعها قبل الحفظ</h2>
      <div class="sum"><span>عدد الدرف</span><b id="qkDoors">${arDigits(r.doors)}</b></div>
      ${r.mode === 'run' ? `<div class="sum"><span>عرض الدرفة الفعلي</span><b id="qkDoorW"><bdi dir="ltr">${arDigits(r.doorW)}</bdi> سم</b></div>` : ''}
      <p class="muted" style="font-size:12px;margin:6px 4px 0">مش عاجبك التقسيم؟ عدّل المدخلات واضغط احسب تاني.</p>
    </div>
    <div class="card">
      <h2>القطع</h2>
      ${rowsHtml}
      ${qkGroupTotals(r.totals)}
    </div>
    <div class="card">
      <h2>التكلفة</h2>
      <div class="sum"><span>سعر المتر</span><span>${egp(r.pricePerM2)}</span></div>
      ${r.cost != null ? `<div class="sum"><span>التكلفة التقديرية</span><b>${egp(r.cost)}</b></div>` : ''}
      ${(r.warnings || []).map((w) => `<p class="muted" style="color:#b45309;font-size:12px;margin:4px">${esc(w)}</p>`).join('')}
      <div class="row" style="margin-top:10px">
        <button class="btn" type="button" id="qkCopy" style="flex:1">انسخ القايمة</button>
        <button class="btn primary" type="button" id="qkShare" style="flex:1">شارك</button>
      </div>
    </div>`;
}

// ===== الفاتورة =====
let assistantInvoiceDraft = null;
function viewInvoiceDraft(id) {
  const d=assistantInvoiceDraft;
  if (!d || d.invoice.orderId!==id || d.workshopId!==wid() || !assistantPermissions().invoice) {location.hash='#/orders';return;}
  viewInvoice(d.invoice.id,d);
}
function viewInvoice(id, draft = null) {
  // الفاتورة بعملتها المحفوظة
  const invRec = (state.invoices || []).find((x) => x.id === id) || draft || {};
  const egp = (n, c2) => egpIn(invRec, n, c2 === undefined ? getLang() : c2);
  const found = draft?.invoice || state.invoices.find((i) => i.id === id);
  if (!found) { location.hash = '#/orders'; return; }
  // «المدفوع» على الشاشة = مستندات الدفعات، مش رقم مخزّن على الفاتورة
  const inv = invPaid(found);
  const order = state.orders.find((o) => o.id === inv.orderId);
  setHeader(draft ? 'مراجعة فاتورة' : `فاتورة ${inv.number}`, order ? `#/order/${order.id}` : '#/orders');
  view().innerHTML = `
    ${draft ? `<div class="card no-print"><h2>راجع قبل الحفظ</h2><p>١. راجع العميل وأمر الشغل. ٢. راجع البنود والضريبة والإجمالي. ٣. أكد الحفظ لو كله تمام.</p><p>أمر الشغل بتاريخ ${esc(arDate(order?.date))}. ${draft.payment ? 'هيتسجل سند عربون من الأمر: '+esc(egp(draft.payment.amount)) : ''}</p><p class="muted">لسه ما اتحفظتش ومش هتتبعت لوحدها.</p></div>` : ''}
    <div class="paper${draft ? ' no-print' : ''}">
      <h2>${esc(state.settings.workshop.name || 'الورشة')}</h2>
      <div class="muted">${esc(state.settings.workshop.phone || '')}</div>
      <div style="display:flex;justify-content:space-between;margin-top:8px">
        <span>فاتورة رقم <b>${inv.number}</b></span><span>${esc(arDate(inv.date))}</span>
      </div>
      <div>العميل: <b>${esc(inv.customer.name || '—')}</b>${inv.customer.phone ? ' · ' + esc(inv.customer.phone) : ''}</div>
      <div id="invScenes" class="row" style="margin-top:10px"></div>
      <table>
        <thead><tr><th>البند</th><th>المقاس</th><th>م²</th><th>سعر المتر</th><th>الإجمالي</th></tr></thead>
        <tbody>
          ${inv.lines.map((l) => `<tr><td data-label="البند">${esc(l.name)}</td><td data-label="المقاس">${esc(l.size)}${l.count > 1 ? ` · عدد ${l.count}` : ''}</td><td class="num" data-label="م²">${l.areaM2}<span class="mob-unit"> م²</span></td><td class="num" data-label="سعر المتر">${egp(l.pricePerM2)}<span class="mob-unit">/م</span></td><td class="num" data-label="الإجمالي">${egp(l.total)}</td></tr>`).join('')}
          ${(inv.extras || []).map((e) => `<tr><td data-label="البند">${esc(e.name)}</td><td data-label="المقاس">${e.qty > 1 ? e.qty + ' ' + esc(e.unit || '') : '—'}</td><td class="num" data-label="م²">—</td><td class="num" data-label="سعر المتر">—</td><td class="num" data-label="الإجمالي">${egp(e.amount)}</td></tr>`).join('')}
        </tbody>
      </table>
      ${(() => {
        // سطر واحد لما مفيش حاجة بتفرق: مفيش مصاريف إضافية ولا ضريبة ولا خصم.
        // لو فيه أي واحد فيهم، بنفصّل عشان الفرق يبان.
        const extras = Number(inv.extrasTotal) || 0;
        const tax = Number(inv.taxAmount) || 0;
        const discount = Number(inv.discountAmount || (inv.discount && inv.discount.amount)) || 0;
        const plain = !extras && !tax && !discount;
        if (plain) return '';
        return `<div class="sum"><span>إجمالي الشغل</span><span>${egp(inv.itemsTotal)}</span></div>`
          + (extras ? `<div class="sum"><span>مصاريف إضافية</span><span>${egp(extras)}</span></div>` : '')
          + (discount ? `<div class="sum"><span>${t('inv.discount')}</span><span>− ${egp(discount)}</span></div>` : '')
          + (tax ? `<div class="sum"><span>${t('inv.taxLine', { r: arDigits(inv.taxRate) })}</span><span>${egp(tax)}</span></div>` : '');
      })()}
      <div class="sum big"><span>${inv.taxAmount ? t('inv.totalWithTax') : t('inv.total')}</span><span>${egp(inv.total)}</span></div>
      ${priceEstimateTag(inv) ? `<div class="muted no-print" style="font-size:12px;color:#8a4b00;margin:2px 0 6px">${esc(priceEstimateTag(inv))}</div>` : ''}
      ${priceEstimateShort(inv) ? `<div class="muted print-only" style="font-size:12px;color:#8a4b00;margin:2px 0 6px">${esc(priceEstimateShort(inv))}</div>` : ''}
      ${inv.taxAmount ? `<div class="muted" style="font-size:12px">${t('inv.taxNos', { w: `<bdi dir="ltr" data-latin>${esc(inv.taxWorkshopNumber || '')}</bdi>`, c: inv.taxCustomerNumber ? `<bdi dir="ltr" data-latin>${esc(inv.taxCustomerNumber)}</bdi>` : esc(t('inv.noCustomerTaxNo')) })}</div>` : ''}
      ${(!inv.taxAmount && inv.taxReason === 'no-workshop-number') ? `<div class="muted" style="font-size:12px;color:#b45309">${t('inv.taxNoWorkshop')}</div>` : ''}
      ${(() => {
        // الفاتورة بتعرض التفصيل كامل: الإجمالي (رقم المستند) − المرتجعات = الصافي، والباقي = الصافي − المدفوع.
        // «الباقي» القديم كان بيتجاهل المرتجعات، فكان بيقول للعميل عليه أكتر من اللي عليه فعلًا.
        // الأرقام من نفس المصدر اللي بيغذّي الإيصال والصورة وأعمار الديون — مش حساب تاني على الشاشة
        const returned = Number(inv.returned != null ? inv.returned : (returnedOfInvoice(state.returns || [], inv.id) || 0));
        const net = Number(inv.net != null ? inv.net : Math.max(0, (Number(inv.total) || 0) - returned));
        const paid = Number(inv.paid) || 0;
        const due = Number(inv.remaining != null ? inv.remaining : Math.round((net - paid) * 100) / 100);
        return (returned > 0 ? `<div class="sum"><span>${t('inv.returnsLine')}</span><span>${egpMinus(returned)}</span></div>
      <div class="sum"><span>${t('inv.netLine')}</span><b>${egp(net)}</b></div>` : '')
          + `<div class="sum"><span>${t('inv.paidLine')}</span><span>${egp(paid)}</span></div>
      <div class="sum"><span>${t('inv.dueLine')}</span><span>${egp(due)}</span></div>`;
      })()}
      <div style="margin-top:8px"><span class="badge ${inv.status === 'paid' ? '' : 'warn'}">${STATUS_LABEL[inv.status]}</span></div>
      <div class="sig"><span>${t('inv.signShop')}: ....................</span><span>${t('inv.signCustomer')}: ....................</span></div>
    </div>
    <div class="need no-print" id="need" hidden></div>
    ${draft ? `<div class="row no-print"><button type="button" class="btn primary" id="askWorkshopCommit">تأكيد حفظ الفاتورة</button><button type="button" class="btn" id="askWorkshopCancel">إلغاء</button></div><p id="draftInvoiceStatus" role="status" class="no-print"></p>` : `<div class="row no-print" style="margin-top:12px">
      <button class="btn primary" id="printBtn">طباعة / PDF</button>
      <button class="btn" id="shareBtn">مشاركة</button>
    </div>
    <div class="row no-print" style="margin-top:8px">
      <button class="btn" id="payBtn">تسجيل دفعة</button>
      <button class="btn" id="thermalBtn">${t('print.thermal')}</button>
      <a class="btn" href="#/return/sale/${esc(inv.id)}">مرتجع بيع${returnedOfInvoice(state.returns || [], inv.id) ? ' (' + egp(returnedOfInvoice(state.returns || [], inv.id)) + ')' : ''}</a>
    </div>`}`;
  if (draft) {
    $('#askWorkshopCancel').onclick=()=>{assistantInvoiceDraft=null;location.hash=`#/order/${inv.orderId}`;};
    $('#askWorkshopCommit').onclick=draft.confirm;
    drawScenes($('#invScenes'),order?.units || [],state.settings,{});return;
  }
  $('#printBtn').onclick = () => printInvoiceChoice();
  blockIfIncomplete(order || inv, { editHash: order ? `#/order/${order.id}/edit` : '#/orders' });
  $('#shareBtn').onclick = () => shareInvoiceImage({
    title: `فاتورة ${inv.number}`, workshop: state.settings.workshop, date: arDate(inv.date),
    customer: inv.customer, lines: inv.lines, extras: inv.extras,
    total: inv.total, paid: inv.paid, remaining: inv.remaining, returned: inv.returned || 0, net: inv.net != null ? inv.net : inv.total, units: order ? order.units : [],
    taxAmount: inv.taxAmount || 0, taxRate: inv.taxRate || 0,
    taxWorkshopNumber: inv.taxWorkshopNumber || '', taxCustomerNumber: inv.taxCustomerNumber || ''
  }, state.settings).catch((e) => toast(e.message || 'المشاركة مش متاحة'));
  $('#payBtn').onclick = () => {
    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.innerHTML = `<div class="sheetbox">
      <h2 style="margin:0 0 10px">تحصيل من ${esc((inv.customer || {}).name || 'العميل')}</h2>
      <div class="field"><label>المبلغ</label><input id="payAmount" type="text" inputmode="decimal" value="${esc(inv.remaining || '')}"></div>
      <div class="field"><label>طريقة الدفع</label>${methodChips(defaultMethod(state.settings), 'payPm')}</div>
      <button class="btn primary block" id="paySave">تسجيل</button>
      <button class="btn block" id="payCancel" style="margin-top:8px">إلغاء</button>
    </div>`;
    document.body.appendChild(sheet);
    const getMethod = wireChips(sheet, 'payPm');
    sheet.querySelector('#payCancel').onclick = () => sheet.remove();
    sheet.querySelector('#paySave').onclick = async () => {
      // الأرقام العربية في الخانة: num() تفهمها، Number() بترجع NaN وتقول «المبلغ لازم أكبر من صفر» غلط
      const amount = num(sheet.querySelector('#payAmount').value);
      if (!(amount > 0)) { toast('المبلغ لازم أكبر من صفر'); return; }
      const next = await saveCollection({ amount, method: getMethod(), invoice: inv });
      sheet.remove();
      toast(next.status === 'paid' ? 'الفاتورة مدفوعة' : 'تم تسجيل الدفعة');
      viewInvoice(next.id);
    };
  };
  $('#thermalBtn').onclick = () => printThermal(inv, state.settings, { paperMm: paperMmOf(state.settings) })
    .then(() => toast(t('print.sent')))
    .catch((e) => toast(printerError(e)));
  drawScenes($('#invScenes'), order ? order.units : [], state.settings, {});
}

// ===== حساب العميل =====
function viewCustomer(id) {
  const c = customerOf(id);
  if (!c) { location.hash = '#/customers'; return; }
  const acc = customerAccount(id, state.orders || [], billingDocs().invoices, c.openingBalance, billingDocs().payments);
  const accNet = customerNet(c);
  setHeader(c.name, '#/customers');
  const phones = [c.phone && `موبايل ${c.phone}`, c.phone2 && `أرضي ${c.phone2}`, c.whatsapp && `واتساب ${c.whatsapp}`].filter(Boolean);
  view().innerHTML = `
    <div class="card">
      <div class="muted">${phones.length ? phones.map(esc).join(' · ') : 'من غير تليفون'}</div>
      <a class="btn block" href="#/customer/${esc(c.id)}/statement" style="margin-top:8px">كشف حساب مطبوع</a>
      ${(c.addresses && c.addresses.length) ? c.addresses.map((a, i) => `<div class="muted">${esc(a)}${i === (c.primaryAddress || 0) ? ' <span class="badge">أساسي</span>' : ''}</div>`).join('') : (c.address ? `<div class="muted">${esc(c.address)}</div>` : '')}
      ${c.taxId ? `<div class="muted">ضريبي: ${esc(c.taxId)}</div>` : ''}
      ${c.crn ? `<div class="muted">سجل تجاري: ${esc(c.crn)}</div>` : ''}
      ${(() => {
        // الموقع: الوصف لو مكتوب، والإحداثيات لو متسجلة — والزرار بيفتح خرايط الموبايل
        const loc = locationOf(c);
        const link = mapLink(c);
        return `<div class="sum" style="margin-top:6px"><span>${esc(t('loc.label'))}</span><span>${loc.label ? esc(loc.label) : `<span class="muted">${esc(t('loc.none'))}</span>`}</span></div>
          <div class="row" style="gap:6px;margin-top:6px">
            <a class="btn" href="#/customer/${esc(c.id)}/location" style="flex:1">${loc.has || loc.note ? esc(t('loc.change')) : esc(t('loc.pick'))}</a>
            ${link ? `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener" style="flex:1">${esc(t('loc.open'))}</a>` : ''}
          </div>`;
      })()}
      <div style="margin-top:6px"><span class="badge ${c.terms === 'credit' ? 'warn' : ''}">${c.terms === 'credit' ? `آجل${c.creditLimit ? ' · حد ' + egp(c.creditLimit) : ''}` : 'كاش'}</span></div>
      ${c.notes ? `<div class="muted" style="margin-top:6px">${esc(c.notes)}</div>` : ''}
      <div class="row" style="margin-top:10px">
        <a class="btn primary" href="#/order/new" data-new="${esc(c.id)}">أمر شغل جديد</a>
        <a class="btn" href="tel:${esc(c.phone || '')}">اتصال</a>
      </div>
    </div>
    <div class="card">
      <h2>${t('tax.title')}</h2>
      <label class="row" style="align-items:center;gap:6px"><input type="checkbox" id="taxReg" ${c.taxRegistered ? 'checked' : ''}> ${t('tax.registered')}</label>
      <div class="muted" style="font-size:12px">${c.taxRegistered
        ? (c.taxId ? t('tax.numberIs', { n: esc(c.taxId) }) : `<span style="color:#b45309">${t('tax.noNumber')}</span>`)
        : t('tax.offNote')}</div>
    </div>
    ${moneyVisible() ? `<div class="card">
      <h2>الحساب</h2>
      <div class="sum"><span>إجمالي الفواتير</span><span>${egp(acc.billed)}</span></div>
      <div class="sum"><span>المدفوع</span><span>${egp(acc.paid)}</span></div>
      ${acc.opening ? `<div class="sum"><span>رصيد افتتاحي</span><span>${egp(acc.opening)}</span></div>` : ''}
      <div class="sum"><span>الباقي عليه</span><b>${egp(accNet.outstanding)}</b></div>
    </div>` : ''}
    <div class="card">
      <h2>الفواتير</h2>
      ${acc.invoices.length ? acc.invoices.map((i) => `<a class="item" href="#/invoice/${esc(i.id)}" style="margin-bottom:6px">
        <div class="grow"><div class="name">فاتورة ${i.number}</div><div class="sub">${esc(arDate(i.date))} · ${STATUS_LABEL[i.status]}</div></div>
        <div class="amt">${egp(i.total)}</div></a>`).join('') : '<div class="muted">مفيش فواتير</div>'}
    </div>
    <div class="card">
      <h2>أوامر الشغل</h2>
      ${acc.orders.length ? acc.orders.map((o) => `<a class="item" href="#/order/${esc(o.id)}" style="margin-bottom:6px">
        <div class="grow"><div class="name">${esc(arDate(o.date))}</div><div class="sub">${(o.units || []).length} وحدة · ${statusName(o.status)}${o.invoiceId ? ' · مفوتَرة' : ''}</div></div>
        <div class="amt">${egp(o.total)}</div></a>`).join('') : '<div class="muted">مفيش أوامر</div>'}
    </div>`;
  const nb = view().querySelector('[data-new]');
  if (nb) nb.onclick = () => { state.draft = emptyDraft(c); };
  const taxReg = view().querySelector('#taxReg');
  if (taxReg) {
    taxReg.onchange = async () => {
      const rec = { ...c, taxRegistered: !!taxReg.checked };
      await db.put('customers', rec);
      const idx = state.customers.findIndex((x) => x.id === c.id);
      if (idx >= 0) state.customers[idx] = rec;
      toast(t('tax.saved'));
      viewCustomer(id);
    };
  }
  // كارت المقاسات المحفوظة
  if (!view().querySelector('#msrCard')) view().insertAdjacentHTML('beforeend', customerMeasurementsCard(c));
  // كارت حذف العميل في آخر الشاشة (بنسخة احتياطية إجبارية وتأكيد) — للمالك بس.
  // كان بيترسم لأي حد يفتح شاشة العميل، والمحاسب والفني عندهم المسار ده.
  if (session.role === 'owner' && !view().querySelector('#delCustBtn')) {
    view().insertAdjacentHTML('beforeend', customerDeleteCard(c));
    bindCustomerDelete(c, () => viewCustomers());
  }
}

// ===== الإعدادات =====
// ملاحظة الترحيل: سماحية القص القديمة كانت بالسنتيمتر. بتظهر مرة واحدة بعد التصحيح.
function cutMigratedNote(s) {
  const m = (s.cut || {}).migrated;
  if (!m) return '';
  const cm = Number(m.fromCm) || 0;
  return `<p class="muted" style="margin:0 4px;font-size:12px;color:#b45309">${esc(t('settings.cutMigrated', { cm: String(cm), mm: String(Math.round(cm * 10)), to: String(m.toMm) }))}</p>`;
}

// اسم مقروء لمفتاح السعر في السجل — المستخدم مايشوفش مفاتيح كود
const PRICE_KEY_LABELS = { 'pricing.salePerM2': 'سعر الورشة للمتر' };
function priceKeyLabel(key) {
  const hit = PRICE_KEY_LABELS[key];
  if (hit) return hit;
  return String(key || '').replace(/^pricing\./, '');
}

function viewSettings() {
  const s = state.settings;
  const root0 = view();
  setHeader('الإعدادات', null);
  view().innerHTML = `
    <form id="sf">
      <div class="card">
        <h2>الورشة</h2>
        <div class="field"><label>اسم الورشة</label><input name="wname" value="${esc(s.workshop.name)}"></div>
        <div class="field"><label>التليفون</label><input name="wphone" inputmode="tel" value="${esc(s.workshop.phone || '')}"></div>
        <div class="field"><label>${esc(t('cur.workshop'))}</label>
          <select name="wcurrency">
            ${WORKSHOP_CURRENCIES.map((c) => `<option value="${esc(c.code)}" ${c.code === (s.currency || DEFAULT_WORKSHOP_CURRENCY) ? 'selected' : ''}>${esc((getLang() === 'en' ? c.nameEn : c.nameAr) + ' — ' + (getLang() === 'en' ? c.en : c.ar))}</option>`).join('')}
          </select>
          <p class="note" style="margin:4px 0 0">${esc(t('cur.workshopNote'))}</p>
        </div>
      </div>
      <div class="card">
        <h2>سعر المتر</h2>
        <div class="field"><label>سعر الورشة العام للمتر</label><input name="salePerM2" type="text" inputmode="decimal" value="${esc(s.pricing.salePerM2)}">
          ${(() => {
            const meta = priceMetaOf(s, 'pricing.salePerM2');
            const age = priceAge(meta, todayISO());
            if (!meta) return `<p class="note" style="margin:4px 0 0">${t('price.never')}</p>`;
            const when = t('price.updatedAt', { d: arDate(meta.at) });
            return `<p class="note" style="margin:4px 0 0">${esc(when)}${age.stale ? ` · <b style="color:#b06a00">${t('price.stale')}</b>` : ''}${meta.estimated ? ' · ' + t('price.estimated') : ''}${meta.source ? ` · ${esc(meta.source)}` : ''}</p>`;
          })()}
        </div>
        ${(() => {
          const rows = historyFor(s, null, 8);
          if (!rows.length) return '';
          return `<div class="card" style="margin-top:10px">
            <h2>${t('price.historyTitle')}</h2>
            ${rows.map((e) => `<div style="padding:7px 0;border-bottom:1px solid rgba(0,0,0,.07)">
              <div class="muted" style="font-size:12px">${esc(priceKeyLabel(e.key))}</div>
              <div style="margin-top:2px;line-height:1.6;overflow-wrap:anywhere"><bdi>${e.from == null || e.from === 0 ? t('price.firstEntry') : egp(e.from)} ← ${e.to == null ? t('price.never') : egp(e.to)}</bdi>
                <span class="muted" style="font-size:12px">· ${esc(arDate(e.at))}${e.source ? ' · ' + esc(e.source) : ''}</span></div>
            </div>`).join('')}
          </div>`;
        })()}
        ${Object.entries(s.systems).map(([k, d]) => `<div class="field"><label>${esc(d.name)}</label>
          <input name="type_${esc(k)}" type="text" inputmode="decimal" placeholder="${t('price.notSet')}" value="${esc(priceFieldValue(d.pricePerM2))}"></div>`).join('')}
        <div class="field"><label>هامش السعر المقترح ٪</label><input name="margin" type="text" inputmode="decimal" value="${esc(s.pricing.suggestedMarginPct)}"></div>
        <div class="field"><label>نسبة الهالك ٪ (على القطاعات بس)</label><input name="wastePct" type="text" inputmode="decimal" min="0" value="${esc((s.pricing || {}).wastePct != null ? s.pricing.wastePct : 10)}"></div>
        <div class="row">
          <div style="flex:1"><label>${t('settings.kerfMm')}</label><input name="kerfMm" type="text" inputmode="decimal" min="0" step="0.5" value="${(s.bar || {}).kerfMm != null && (s.bar || {}).kerfMm !== '' ? esc(s.bar.kerfMm) : ''}" placeholder="—"></div>
          <div style="flex:1"><label>${t('settings.endTrimMm')}</label><input name="endTrimMm" type="text" inputmode="decimal" min="0" step="1" value="${(s.bar || {}).endTrimMm != null && (s.bar || {}).endTrimMm !== '' ? esc(s.bar.endTrimMm) : ''}" placeholder="—"></div>
        </div>
        <div class="field"><label>${t('settings.trimPerSideMm')}</label><input name="trimMm" type="text" inputmode="decimal" min="0" max="5" step="0.5" value="${(s.cut || {}).trimPerSideMm != null ? esc(s.cut.trimPerSideMm) : ''}" placeholder="—"></div>
        ${cutMigratedNote(s)}
        <div class="field"><label>أقل طول باقة يتسجل (سم)</label><input name="minOffcutCm" type="text" inputmode="decimal" value="${esc(Math.round(minOffcutMm(s) / 10))}"></div>
        <div class="field"><label>وحدة العرض</label><select name="unitDisplay">
          ${UNITS.map((u) => `<option value="${esc(u.key)}" ${unitOf(s).key === u.key ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}
        </select></div>
        <div class="row">
          <div style="flex:1"><label>أقل عرض درفة (مم)</label><input name="limMinSashW" type="text" inputmode="decimal" value="${esc(((s.limits || {}).minSashWidthMm) || '')}"></div>
          <div style="flex:1"><label>أكبر عرض درفة (مم)</label><input name="limMaxSashW" type="text" inputmode="decimal" value="${esc(((s.limits || {}).maxSashWidthMm) || '')}"></div>
        </div>
        <div class="row">
          <div style="flex:1"><label>أقل ارتفاع درفة (مم)</label><input name="limMinSashH" type="text" inputmode="decimal" value="${esc(((s.limits || {}).minSashHeightMm) || '')}"></div>
          <div style="flex:1"><label>أكبر ارتفاع درفة (مم)</label><input name="limMaxSashH" type="text" inputmode="decimal" value="${esc(((s.limits || {}).maxSashHeightMm) || '')}"></div>
        </div>
        <div class="row">
          <div style="flex:1"><label>أقصى عدد درف</label><input name="limMaxLeaves" type="text" inputmode="decimal" inputmode="numeric" value="${esc(((s.limits || {}).maxLeaves) || '')}"></div>
          <div style="flex:1"><label>أقل عرض حلق (مم)</label><input name="limMinFrame" type="text" inputmode="decimal" value="${esc(((s.limits || {}).minFrameMm) || '')}"></div>
        </div>
        <p class="muted" style="margin:0 4px">${t('set.l22')}</p>
        <p class="muted" style="margin:0 4px">طول القص = الطول الصافي + بدل الزاويه + سماحية القص اللي فوق. جداول التخصيم بتدي مقاس القطعة النهائي، فالسماحية فاضية أو صفر معناها مفيش زيادة.</p>
        <p class="muted" style="margin:0 4px">${t('set.l29')}</p>
      </div>
      <div class="card">
        <h2>الهامش وسعر العميل</h2>
        <div class="row">
          <div style="flex:1"><label>الهامش ٪ من التكلفة</label><input name="marginPct" type="text" inputmode="decimal" value="${esc(s.pricing.marginPct != null ? s.pricing.marginPct : s.pricing.suggestedMarginPct)}"></div>
          <div style="flex:1"><label>أو مبلغ ثابت للأمر</label><input name="marginAmount" type="text" inputmode="decimal" value="${esc(s.pricing.marginAmount || 0)}"></div>
        </div>
        <label style="display:flex;gap:8px;align-items:center;margin-top:10px">
          <input type="checkbox" name="autoPrice" ${s.pricing.autoPrice ? 'checked' : ''} style="width:auto">
          <span>${t('set.l13')}</span>
        </label>
        <p class="muted">${t('set.l20')}</p>
      </div>
      <div class="card">
        <h2>بنود المصاريف الإضافية</h2>
        ${(s.extras || []).map((e, i) => `<div class="row" style="margin-bottom:8px">
          <div style="flex:2"><label>${esc(e.name)}</label></div>
          <div><input name="ex_${i}" type="text" inputmode="decimal" value="${esc(e.amount || 0)}" aria-label="${esc(e.name)}"></div>
        </div>`).join('')}
        <p class="muted">${t('set.l27')}</p>
      </div>
      <div class="card" id="accCard">
        <h2>الإكسسوارات</h2>
        <p class="muted">سعر الوحدة لكل صنف. صفر معناه «مش متسجل» — البرنامج مش بيخترع سعر ولا كمية: الكمية بتتحدد في أمر الشغل، والصنف اللي من غير كمية ميدخلش في التكلفة.</p>
        <p class="muted" style="font-size:12px">${esc(t('acc.kgPerMHint'))} — ${esc(t('acc.perMetreNote'))}</p>
        ${Object.entries(s.accessories || {}).map(([k, a], i) => `<div class="row" style="margin-bottom:8px;align-items:flex-end" data-accrow="${esc(k)}">
          <div style="flex:2"><label${i ? ' class="sr"' : ''}>الصنف</label><input data-acc="${esc(k)}" data-af="name" value="${esc(a.name)}"></div>
          <div style="width:86px"><label${i ? ' class="sr"' : ''}>الوحدة</label><input data-acc="${esc(k)}" data-af="unit" value="${esc(a.unit || '')}"></div>
          <div style="width:96px"><label${i ? ' class="sr"' : ''}>السعر</label><input data-acc="${esc(k)}" data-af="price" type="text" inputmode="decimal" value="${Number(a.price) > 0 ? esc(a.price) : ''}"></div>
          <div style="width:86px"><label${i ? ' class="sr"' : ''}>${esc(t('acc.kgPerM'))}</label><input data-acc="${esc(k)}" data-af="kgPerM" type="text" inputmode="decimal" value="${Number(a.kgPerM) > 0 ? esc(a.kgPerM) : ''}" title="${esc(t('acc.kgPerMHint'))}"></div>
          <button type="button" class="x" data-accDel="${esc(k)}" aria-label="مسح">✕</button>
        </div>`).join('')}
        <div class="row" style="margin-top:10px;align-items:flex-end">
          <div style="flex:2"><label>صنف جديد</label><input id="accNew" placeholder="مثال: كليبس"></div>
          <div style="width:86px"><label>الوحدة</label><input id="accNewUnit" placeholder="قطعة"></div>
          <div style="width:96px"><label>السعر</label><input id="accNewPrice" type="text" inputmode="decimal"></div>
          <button type="button" class="btn" id="accAdd">إضافة</button>
        </div>
      </div>
      <div class="card" id="glassCard">
        <h2>الزجاج</h2>
        <p class="muted">${t('set.l39')}</p>
        ${Object.entries(s.glass || {}).map(([k, g], i) => `<div class="row" style="margin-bottom:8px;align-items:flex-end" data-glassrow="${esc(k)}">
          <div style="flex:2"><label${i ? ' class="sr"' : ''}>النوع</label><input data-glass="${esc(k)}" data-gf="name" value="${esc(g.name)}"></div>
          <div style="width:110px"><label${i ? ' class="sr"' : ''}>سعر المتر م²</label><input data-glass="${esc(k)}" data-gf="pricePerM2" type="text" inputmode="decimal" value="${Number(g.pricePerM2) > 0 ? esc(g.pricePerM2) : ''}"></div>
          <div style="width:92px"><label${i ? ' class="sr"' : ''}>${t('glass.thickness')}</label><input data-glass="${esc(k)}" data-gf="thicknessMm" type="text" inputmode="decimal" value="${g.thicknessMm == null ? '' : esc(g.thicknessMm)}" placeholder="مم"></div>
          <button type="button" class="x" data-glassDel="${esc(k)}" aria-label="مسح">✕</button>
        </div>`).join('')}
        <div class="row" style="margin-top:10px;align-items:flex-end">
          <div style="flex:2"><label>نوع جديد</label><input id="glassNew" placeholder="مثال: زجاج حليبي ٦ مم"></div>
          <div style="width:110px"><label>سعر المتر م²</label><input id="glassNewPrice" type="text" inputmode="decimal"></div>
          <div style="width:92px"><label>${t('glass.thickness')}</label><input id="glassNewThickness" type="text" inputmode="decimal" placeholder="مم"></div>
          <button type="button" class="btn" id="glassAdd">إضافة</button>
        </div>
      </div>
      <div class="card">
        <h2>${esc(t('settings.language'))}</h2>
        <p class="muted">${esc(t('settings.languageHint'))}</p>
        <div class="row">
          ${LANGS.map((l) => `<label class="btn" style="flex:1;text-align:center">
            <input type="radio" name="langPick" value="${esc(l.code)}" ${getLang() === l.code ? 'checked' : ''} style="margin-inline-end:6px">${esc(l.name)}
          </label>`).join('')}
        </div>
      </div>
      <div class="card">
        <h2>${t('home.backupTitle')}</h2>
        <p class="muted">${t('set.l19')}</p>
        <div class="sum"><span>آخر نسخة</span><span id="snapLast">—</span></div>
        <div class="row" style="margin-top:8px">
          <button class="btn" type="button" id="snapNow" style="flex:1">نسخة دلوقتي</button>
          <button class="btn" type="button" id="snapShare" style="flex:1">مشاركة الملف</button>
        </div>
        <button class="btn primary block" type="button" id="secureBackupOpen" style="margin-top:8px">${t('backup.secureOpen')}</button>
        <button class="btn block" type="button" id="backupBtn" style="margin-top:8px">تنزيل نسخة احتياطية</button>
        <p class="note" style="margin:6px 2px 0">${t('backup.localOnly')}</p>
        <div id="snapList" class="list" style="margin-top:10px"></div>
        <a class="btn block" href="#/settings/import" style="margin-top:8px">${t('set.l16')}</a>
        <a class="btn block" href="#/settings/danger" style="margin-top:8px">${t('set.l35')}</a>
        <label class="btn block" style="margin-top:8px;text-align:center">استرجاع من ملف
          <input type="file" id="restoreFile" accept="application/json,.json,.warsha" style="display:none">
        </label>
        ${OFFLINE_ONLY ? `<p class="muted" style="font-size:12px;margin:8px 4px 0" id="offlineOnlyNote">${esc(OFFLINE_NOTE)}</p>` : ''}
        ${OFFLINE_ONLY ? '' : syncConfigured() ? `<div id="cloudSnapBox" style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px">
          <div class="muted" style="font-size:12px;margin-bottom:6px">${t('cloud.title')}</div>
          <button class="btn block" type="button" id="cloudSnapUp">${t('cloud.up')}</button>
          <button class="btn block" type="button" id="cloudSnapShow" style="margin-top:6px">${t('cloud.list')}</button>
          <div id="cloudSnapOut" class="muted" style="font-size:12px;margin-top:6px" role="status"></div>
          <div id="cloudSnapRows"></div>
          <a class="btn block" href="#/settings/sync" style="margin-top:8px">${t('sync.open')}</a>
        </div>` : `<p class="muted" style="font-size:12px;margin:8px 4px 0">${t('cloud.needsSync')}</p>
        <a class="btn block" href="#/settings/sync" style="margin-top:8px">${t('sync.open')}</a>`}
        <div id="restoreOut" class="muted" style="margin-top:8px"></div>
      </div>
      ${(() => {
        const est = (s.marketEstimates || null);
        if (!est || !(est.rows || []).length) return '';
        return `<div class="card" style="border-color:#e8c9a0;background:#fff9f0">
          <h2>${t('est.title')}</h2>
          <p class="muted" style="font-size:12px">${t('est.note', { d: est.checkedAt })}</p>
          ${est.rows.map((r) => `<div class="sum"><span>${esc(r.label)}</span><span><b>${esc(r.value)}</b> <span class="badge warn">${t('est.tag')}</span></span></div>
            <div class="muted" style="font-size:11px;margin:0 0 6px">${esc(r.source)}</div>`).join('')}
          ${(est.unknown || []).length ? `<p class="muted" style="font-size:12px;margin-top:6px">${t('est.unknown', { list: est.unknown.join(' · ') })}</p>` : ''}
        </div>`;
      })()}
      <div class="card">
        <h2>أنواع الشغل والخامات</h2>
        <a class="btn block" href="#/settings/types">أنواع الشغل</a>
        <a class="btn block" href="#/settings/materials" style="margin-top:8px">الخامات وقطاعاتها</a>
        <a class="btn block" href="#/settings/marble" style="margin-top:8px">${t('marble.open')}</a>
      </div>
      <button class="btn primary block" type="submit">حفظ الإعدادات</button>
    </form>
    <p class="muted" style="margin-top:14px;text-align:center">كل حاجة محفوظة على الجهاز. مفيش سيرفر ومفيش نت.</p>
    <p class="muted" style="margin-top:6px;text-align:center;font-size:12px">الإصدار ${esc(APP_VERSION)}</p>`;
  // الزجاج: سعر المتر لكل نوع، بيتحفظ أول ما تخرج من الخانة
  const saveGlass = async () => { await saveWorkshop(); await db.saveSettings(state.settings); };
  root0.querySelectorAll('input[name="langPick"]').forEach((el) => {
    el.addEventListener('change', async () => {
      state.settings.lang = el.value;
      setLang(el.value);
      applyDocumentLang(el.value);
      applyNavLabels();
      await saveGlass();
      viewSettings();
    });
  });
  root0.querySelectorAll('[data-glass]').forEach((el) => {
    el.addEventListener('change', async () => {
      const k = el.dataset.glass;
      if (!state.settings.glass[k]) return;
      if (el.dataset.gf === 'pricePerM2') state.settings.glass[k].pricePerM2 = num(el.value) || 0;
      else if (el.dataset.gf === 'thicknessMm') state.settings.glass[k].thicknessMm = num(el.value) > 0 ? num(el.value) : null;
      else state.settings.glass[k].name = el.value.trim() || state.settings.glass[k].name;
      await saveGlass();
      toast('اتحفظ');
    });
  });
  root0.querySelectorAll('[data-glassDel]').forEach((b) => {
    b.addEventListener('click', async () => {
      if (!await confirmSheet('تشيل نوع الزجاج ده؟', { okText: 'شيله' })) return;
      delete state.settings.glass[b.dataset.glassDel];
      await saveGlass();
      viewSettings();
    });
  });
  root0.querySelectorAll('[data-acc]').forEach((el) => {
    el.addEventListener('change', async () => {
      const k = el.dataset.acc;
      if (!state.settings.accessories[k]) return;
      if (el.dataset.af === 'price') state.settings.accessories[k].price = num(el.value) > 0 ? num(el.value) : null;
      else if (el.dataset.af === 'unit') state.settings.accessories[k].unit = el.value.trim();
      else if (el.dataset.af === 'kgPerM') state.settings.accessories[k].kgPerM = num(el.value) > 0 ? num(el.value) : null;
      else state.settings.accessories[k].name = el.value.trim() || state.settings.accessories[k].name;
      await saveGlass();
      toast('اتحفظ');
    });
  });
  root0.querySelectorAll('[data-accDel]').forEach((b) => {
    b.addEventListener('click', async () => {
      if (!await confirmSheet('تشيل الصنف ده؟', { okText: 'شيله' })) return;
      delete state.settings.accessories[b.dataset.accDel];
      await saveGlass();
      viewSettings();
    });
  });
  const aAdd = $('#accAdd', root0);
  if (aAdd) aAdd.addEventListener('click', async () => {
    const name = ($('#accNew', root0).value || '').trim();
    if (!name) { toast('اسم الصنف مطلوب'); return; }
    state.settings.accessories[name] = { name, unit: ($('#accNewUnit', root0).value || 'قطعة').trim(), price: num($('#accNewPrice', root0).value) > 0 ? num($('#accNewPrice', root0).value) : null };
    await saveGlass();
    viewSettings();
  });
  const gAdd = $('#glassAdd', root0);
  if (gAdd) gAdd.addEventListener('click', async () => {
    const name = ($('#glassNew', root0).value || '').trim();
    if (!name) { toast('اسم الزجاج مطلوب'); return; }
    state.settings.glass[name] = { name, pricePerM2: num($('#glassNewPrice', root0).value) || 0, thicknessMm: num(($('#glassNewThickness', root0) || {}).value) > 0 ? num($('#glassNewThickness', root0).value) : null };
    await saveGlass();
    viewSettings();
  });

  const snapInfo = async () => {
    const el = $('#snapLast', root0);
    const box = $('#snapList', root0);
    try {
      const all = await listSnapshots();
      const latest = all[0] || null;
      state.lastSnapshot = latest;
      if (el) el.textContent = latest ? `${latest.at.slice(0, 16).replace('T', ' ')} · ${latest.records} سجل` : 'مفيش نسخة لسه';
      if (box) {
        box.innerHTML = all.length
          ? all.map((s) => `<div class="item">
              <div class="grow"><div class="name">${esc(s.at.slice(0, 16).replace('T', ' '))}</div>
                <div class="sub">${esc(s.records)} سجل · ${s.kind === 'auto' ? 'تلقائية' : 'يدوية'}</div></div>
              <button class="btn" type="button" data-snaprestore="${esc(s.id)}">استرجاع</button>
            </div>`).join('')
          : '<p class="muted">مفيش نسخ محفوظة لسه.</p>';
        for (const b of box.querySelectorAll('[data-snaprestore]')) {
          b.onclick = async () => {
            const obj = await getSnapshot(b.dataset.snaprestore);
            if (!obj) { toast('النسخة مش موجودة'); return; }
            const r = await restorePayload(obj);
            if (r.ok) { toast('رجعت النسخة'); viewSettings(); }
            else if (!r.canceled) toast(r.error);
          };
        }
      }
    } catch (err) { if (el) el.textContent = 'مش قادر أقرا النسخ: ' + err.message; }
  };
  snapInfo();

  $('#snapNow', root0).onclick = async () => {
    try {
      const rec = await takeSnapshot('manual');
      toast(`اتعملت نسخة (${rec.bytes} حرف)`);
      await snapInfo();
    } catch (err) { toast('النسخة مش اتعملت: ' + err.message); }
  };
  $('#snapShare', root0).onclick = async () => {
    try {
      const payload = await buildBackupPayload();
      const r = await downloadBackupFile(payload, { share: true });
      toast(r.shared ? 'اتفتحت قايمة المشاركة — اختار واتساب' : 'الملف اتنزّل — ابعته من واتساب');
    } catch (err) { toast('المشاركة مش اتعملت: ' + err.message); }
  };
  $('#secureBackupOpen', root0).onclick = () => encryptedBackupSheet();
  $('#backupBtn', root0).onclick = async () => {
    try {
      await takeSnapshot('manual');
      await downloadBackupFile(await buildBackupPayload());
      // «آخر نسخة» = آخر **ملف** اتنزّل على جهاز المستخدم. النسخة الداخلية بتتمسح مع بيانات الموقع،
      // فمينفعش تكون هي المقياس اللي يطمّن صاحب الورشة.
      state.settings.backup = { ...(state.settings.backup || {}), lastFileAt: new Date().toISOString() };
      try { await db.saveSettings(state.settings); } catch (e) { void e; }
      toast('النسخة اتنزّلت');
      await snapInfo();
    } catch (err) { toast('النسخة مش اتنزّلت: ' + err.message); }
  };
  $('#restoreFile', root0).onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const out = $('#restoreOut', root0);
    try {
      e.target.value='';
      if(file.size>ENCRYPTED_BACKUP_LIMIT)throw new Error(t('backup.fileSize'));
      const raw=await file.arrayBuffer();
      if(isEncryptedBackup(raw)){encryptedBackupSheet(raw);return;}
      const obj = JSON.parse(new TextDecoder().decode(raw));
      const r = await restorePayload(obj);
      if (r.ok) {
        const tail = (r.missing && r.missing.length ? ' · ' + t('backup.missingInFile', { list: r.missing.map((n) => BACKUP_STORE_NAMES[n] || t('backup.record')).join(t('common.listSep')) }) : '')
          + (r.skippedPhotos ? ' · ' + t('backup.photosSkipped', { n: arDigits(r.skippedPhotos) }) : '');
        const msg = t('backup.restoredOk') + ' · ' + r.summary + tail;
        toast('رجعت البيانات');
        // الشاشة تعرض أرقام الملف اللي رجع، مش أرقام قبل الاسترجاع
        viewSettings();
        const fresh = $('#restoreOut');
        if (fresh) fresh.textContent = msg;
      }
      else if (!r.canceled) out.textContent = r.error;
    } catch (err) { out.textContent = 'الملف مش مقروء: ' + err.message; }
  };
  // ===== النسخة السحابية المشفّرة =====
  const cloudOut = $('#cloudSnapOut', root0);
  const cloudRows = $('#cloudSnapRows', root0);
  const cloudUp = $('#cloudSnapUp', root0);
  if (cloudUp) cloudUp.onclick = () => cloudPasswordSheet({
    title: t('cloud.upTitle'), confirmLabel: t('cloud.up'),
    onSubmit: async (password, say) => {
      say(t('cloud.preparing'));
      const payload = await buildBackupPayload();
      const bytes = await encryptBackup(payload, password);
      say(t('cloud.uploading'));
      const res = await cloudSnapshotUpload(bytes);
      if (cloudOut) cloudOut.textContent = t('cloud.uploaded', { kb: Math.round(res.bytes / 1024), at: String(res.at || '').slice(0, 16).replace('T', ' ') });
      toast(t('cloud.uploadedToast'));
    }
  });
  const cloudShow = $('#cloudSnapShow', root0);
  if (cloudShow) cloudShow.onclick = async () => {
    if (!cloudRows) return;
    cloudRows.innerHTML = '';
    if (cloudOut) cloudOut.textContent = t('cloud.loading');
    try {
      const list = await cloudSnapshotList();
      if (!list.length) { if (cloudOut) cloudOut.textContent = t('cloud.empty'); return; }
      if (cloudOut) cloudOut.textContent = '';
      cloudRows.innerHTML = list.map((snap) => `<div class="sum" style="gap:8px;align-items:center">
        <span>${esc(String(snap.created_at || '').slice(0, 16).replace('T', ' '))} · ${t('cloud.size', { kb: arDigits(Math.max(1, Math.round(Number(snap.bytes || 0) / 1024))) })}</span>
        <button class="btn" type="button" data-cloudrestore="${esc(snap.id)}">${t('cloud.restore')}</button>
      </div>`).join('');
      cloudRows.querySelectorAll('[data-cloudrestore]').forEach((b) => {
        b.onclick = () => cloudPasswordSheet({
          title: t('cloud.restoreTitle'), confirmLabel: t('cloud.restore'),
          onSubmit: async (password, say) => {
            say(t('cloud.downloading'));
            const bytes = await cloudSnapshotGet(b.dataset.cloudrestore);
            say(t('cloud.opening'));
            let payload;
            try { payload = await decryptBackup(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), password); }
            catch { throw new Error('cloud-wrong-password'); }
            const r = await restorePayload(payload);
            if (r.ok) { toast(t('backup.restored')); location.hash = '#/'; }
            else if (!r.canceled) throw new Error(r.error || t('cloud.failed'));
          }
        });
      });
    } catch (err) { if (cloudOut) cloudOut.textContent = err && err.message ? err.message : t('cloud.failed'); }
  };
  const settingsForm=$('#sf');
  const saveSettingsForm=async(leave=false)=>{
    if(!settingsForm.reportValidity())return false;
    const f=new FormData(settingsForm);
    const curSel = settingsForm.querySelector('select[name=wcurrency]');
    s.workshop.name = f.get('wname') || 'الورشة';
    s.workshop.phone = f.get('wphone') || '';
    // عملة الورشة: اختيار بس — مفيش تحويل، والأرقام المحفوظة ما بتتغيّرش.
    // لكن أسعار تحويل المستندات كانت بالنسبة للعملة القديمة، فبتتفضى لحد ما تتكتب من جديد.
    // الخانة موجودة؟ بس ساعتها نغيّر العملة — أي حفظ تاني (لغة، سعر متر) ميمسّش العملة
    const curField = f.get('wcurrency');
    if (curField) {
      const newCur = String(curField).toUpperCase();
      const oldCur = String(s.currency || DEFAULT_WORKSHOP_CURRENCY).toUpperCase();
      if (newCur !== oldCur) {
        // تنبيه صريح: الأرقام المحفوظة مش بتتحول، والمستندات القديمة بتفضل بعملتها
        const nm = (c) => (getLang() === 'en' ? `${c.nameEn} (${c.en})` : `${c.nameAr} (${c.ar})`);
        const okCur = await confirmSheet(t('cur.changeAsk', {
          from: nm(workshopCurrency(oldCur)),
          to: nm(workshopCurrency(newCur))
        }), { okText: t('cur.changeOk'), cancelText: t('common.cancel') });
        if (!okCur) { if (curSel) curSel.value = oldCur; return false; }
        s.currencies = rebaseCurrencies(s, newCur);
        s.currencyBase = newCur;
      }
      s.currency = newCur;
      setMoneyCurrency(workshopCurrency(s.currency));
    }
    {
      // كل تغيير سعر بيتسجل بالقديم والجديد والتاريخ والمصدر — مفيش تغيير صامت
      const next = num(f.get('salePerM2')) || 0;
      const applied = applyPrice(s, { key: 'pricing.salePerM2', value: next, at: new Date().toISOString(), source: (s.workshop && s.workshop.name) || t('nav.shop') });
      s.priceMeta = applied.settings.priceMeta;
      s.priceHistory = applied.settings.priceHistory;
      s.pricing.salePerM2 = next;
    }
    s.pricing.suggestedMarginPct = num(f.get('margin')) || 0;
    const numOrNull = (v) => (v === '' || v == null ? null : Math.max(0, Number(v) || 0));
    s.pricing.wastePct = f.get('wastePct') === '' || f.get('wastePct') == null ? 10 : Math.max(0, num(f.get('wastePct')) || 0);
    s.bar = { ...(s.bar || {}) };
    s.bar.kerfMm = numOrNull(f.get('kerfMm'));
    s.bar.endTrimMm = numOrNull(f.get('endTrimMm'));
    const trimIn = numOrNull(f.get('trimMm'));
    if (trimIn != null && trimIn > 5) toast('سماحية القص لكل طرف من ٠ لـ ٥ مم');
    s.cut = { ...(s.cut || {}), trimPerSideMm: trimIn == null ? 0 : Math.min(5, trimIn) };
    // وحدة العرض وحدود المقاسات — أرقام في الإعدادات، وفاضية = مش مسجلة
    s.units = { ...(s.units || {}), display: String(f.get('unitDisplay') || 'cm') };
    const limNum = (k) => { const v = f.get(k); return v === '' || v == null ? null : Number(v); };
    s.limits = {
      minSashWidthMm: limNum('limMinSashW'), maxSashWidthMm: limNum('limMaxSashW'),
      minSashHeightMm: limNum('limMinSashH'), maxSashHeightMm: limNum('limMaxSashH'),
      maxLeaves: limNum('limMaxLeaves'), minFrameMm: limNum('limMinFrame')
    };
    s.pricing.marginPct = num(f.get('marginPct')) || 0;
    s.pricing.marginAmount = num(f.get('marginAmount')) || 0;
    s.pricing.autoPrice = !!f.get('autoPrice');
    for (const k of Object.keys(s.systems)) {
      const v = f.get('type_' + k);
      if (v == null) continue;
      // سعر مش متسجل = null، مش صفر: الصفر معناه «ببلاش» في أي حساب
      s.systems[k].pricePerM2 = priceOrNull(v);
    }
    (s.extras || []).forEach((ex, i) => { const v = f.get('ex_' + i); if (v != null) { const n = num(v); ex.amount = n > 0 ? n : 0; } });
    await saveWorkshop();
    await db.saveSettings(s);
    toast('تم حفظ الإعدادات');
    if(!leave){permitLeaving();location.hash='#/orders';}
    return true;
  };
  settingsForm.addEventListener('submit',e=>{e.preventDefault();saveSettingsForm().catch(()=>toast(departureCopy.failure));});
  registerScreenDraft({save:()=>{
    const other=[...view().querySelectorAll(watchedFields)].some(el=>!settingsForm.contains(el)&&rememberedFields.has(el)&&!el.disabled&&!el.readOnly&&rememberedFields.get(el)!==fieldStamp(el));
    return other?false:saveSettingsForm(true);
  }});
  // كارت العملات
  if (!view().querySelector('#curCard')) {
    view().insertAdjacentHTML('beforeend', currenciesCard());
    bindCurrencies();
  }
  // كارت البراند والطباعة
  if (!view().querySelector('#brandCard')) {
    view().insertAdjacentHTML('beforeend', brandingCard());
    bindBranding();
  }
}

// ===== ورقة الاتفاق: التصميم والمقاسات والسعر قبل التصنيع =====
function agreementText(order, computed) {
  const a = order.agreement || {};
  const lines = (order.lines || []).map((l) => `${l.name} ${l.size} — ${egp(l.total)}`);
  const w = orderWarranty(order, state.settings);
  return [
    `اتفاق شغل — ${state.settings.workshop.name}`,
    `العميل: ${(order.customer || {}).name || ''} ${(order.customer || {}).phone || ''}`,
    `التاريخ: ${arDate(order.date)}`,
    ...lines,
    ...(order.extraLines || []).map((e) => `${e.name} — ${egp(e.amount)}`),
    `الإجمالي: ${egp(order.total)}`,
    `العربون: ${egp(order.deposit || 0)} · الباقي: ${egp((order.total || 0) - (order.deposit || 0))}`,
    a.deliveryDate ? `ميعاد التسليم: ${arDate(a.deliveryDate)}` : '',
    w.registered ? `الضمان: ${w.months} شهر من التسليم` : 'الضمان: مش متسجل',
    a.receivedBy ? `استلم: ${a.receivedBy}` : '',
    `الحالة: ${a.status === 'agreed' ? 'متفق عليه' : 'مسودة'}${a.date ? ' — ' + a.date : ''}`
  ].filter(Boolean).join('\n');
}

function viewAgreement(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) { toast('الأمر مش موجود'); location.hash = '#/orders'; return; }
  const a = o.agreement || {};
  setHeader('ورقة الاتفاق', `#/order/${orderId}`);
  const locked = o.priceLocked || !(Number(o.total) > 0);
  view().innerHTML = `
    <div class="card">
      <div class="field"><label>حالة الاتفاق</label>
        <select id="agStatus">
          <option value="draft" ${a.status !== 'agreed' ? 'selected' : ''}>مسودة</option>
          <option value="agreed" ${a.status === 'agreed' ? 'selected' : ''}>متفق عليه</option>
        </select>
      </div>
      <div class="field"><label>تاريخ الاتفاق</label>${dmyField('agDate', esc(a.date || todayISO()), { target: '#agDate' })}<input id="agDate" type="hidden" value="${esc(a.date || todayISO())}"></div>
      <div class="field"><label>ميعاد التسليم</label>${dmyField('agDelivery', esc(a.deliveryDate || ''), { target: '#agDelivery' })}<input id="agDelivery" type="hidden" value="${esc(a.deliveryDate || '')}"></div>
      <div class="field"><label>اسم اللي استلم</label><input id="agBy" value="${esc(a.receivedBy || '')}"></div>
    </div>
    <div class="card">
      <div class="sum"><span>العميل</span><span>${esc((o.customer || {}).name || '—')}</span></div>
      <div class="sum"><span>الإجمالي</span><b>${o.total == null ? 'السعر مش متسجل' : egp(o.total)}</b></div>
      <div class="sum"><span>العربون</span><span>${egp(o.deposit || 0)}</span></div>
      <div class="sum"><span>الباقي</span><span>${o.total == null ? '—' : egp((o.total || 0) - (o.deposit || 0))}</span></div>
      ${(o.lines || []).map((l) => `<div class="sum"><span>${esc(l.name)} ${esc(l.size)}</span><span>${l.total == null ? 'السعر مش متسجل' : egp(l.total)}</span></div>`).join('')}
    </div>
    <div id="sceneBoxAg"></div>
    ${locked ? '<p class="note">الاتفاق مايتعملش قبل ما السعر يبقى متسجل.</p>' : ''}
    <button class="btn primary block" id="agSave" ${locked ? 'disabled' : ''}>حفظ الاتفاق</button>
    <button class="btn block" id="agPrint" style="margin-top:8px" ${locked ? 'disabled' : ''}>طبع</button>
    <button class="btn block" id="agShare" style="margin-top:8px" ${locked ? 'disabled' : ''}>تشير على واتساب</button>`;
  const root = view();
  const scene = $('#sceneBoxAg', root);
  if (scene) drawScenes(scene, o.units || [], state.settings, {});
  $('#agSave', root).onclick = async () => {
    o.agreement = {
      status: $('#agStatus', root).value,
      date: $('#agDate', root).value || todayISO(),
      deliveryDate: $('#agDelivery', root).value || null,
      receivedBy: $('#agBy', root).value || ''
    };
    await db.put('orders', o);
    toast(o.agreement.status === 'agreed' ? 'اتفقنا — الأمر يقدر يتصنّع' : 'محفوظ كمسودة');
    location.hash = `#/order/${o.id}`;
  };
  const text = () => agreementText(o, null);
  $('#agPrint', root).onclick = () => {
    const w = window.open('', '_blank');
    if (!w) { toast('المتصفح منع فتح نافذة الطبع'); return; }
    w.document.write(`<pre style="font-family:monospace;direction:rtl;font-size:14px">${esc(text())}</pre>`);
    w.document.close(); w.focus(); w.print();
  };
  $('#agShare', root).onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ text: text() });
      else { await navigator.clipboard.writeText(text()); toast('اتنسخت — الصقها في واتساب'); }
    } catch (err) { void err; }
  };
}

// ===== كارت الضمان =====
function viewWarranty(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) { toast('الأمر مش موجود'); location.hash = '#/orders'; return; }
  const w = warrantyState(o, state.settings);
  setHeader('كارت الضمان', `#/order/${orderId}`);
  const lines = [
    `كارت ضمان — ${state.settings.workshop.name}`,
    `العميل: ${(o.customer || {}).name || ''}`,
    `الشغل: ${(o.lines || []).map((l) => l.name + ' ' + l.size).join(' · ')}`,
    `تاريخ التسليم: ${w.deliveredAt ? arDate(w.deliveredAt) : 'لسه ما اتسلمش'}`,
    `انتهاء الضمان: ${w.endsAt || 'مش متسجل'}`,
    ...w.perType.map((p) => `${p.name}: ${p.months == null ? 'المدة مش متسجلة' : p.months + ' شهر'}${p.covered ? ' — شامل: ' + p.covered : ''}${p.excluded ? ' — مستثنى: ' + p.excluded : ''}`)
  ].join('\n');
  view().innerHTML = `
    <div class="card">
      ${!w.registered ? '<p class="note">مدة الضمان مش متسجلة لنوع الشغل ده — سجّلها من الإعدادات ← أنواع الشغل.</p>' : ''}
      <div class="sum"><span>تاريخ التسليم</span><span>${w.deliveredAt ? esc(arDate(w.deliveredAt)) : '—'}</span></div>
      <div class="sum"><span>انتهاء الضمان</span><b>${esc(w.endsAt || 'مش متسجل')}</b></div>
      ${w.daysLeft != null ? `<div class="sum"><span>الباقي</span><span>${w.daysLeft} يوم</span></div>` : ''}
    </div>
    ${w.perType.map((p) => `<div class="card">
      <h2>${esc(p.name)}</h2>
      <div class="sum"><span>المدة</span><span>${p.months == null ? 'مش متسجلة' : p.months + ' شهر'}</span></div>
      <div class="sum"><span>شامل</span><span>${esc(p.covered || '—')}</span></div>
      <div class="sum"><span>مستثنى</span><span>${esc(p.excluded || '—')}</span></div>
    </div>`).join('')}
    <button class="btn block" id="wPrint">طبع الكارت</button>`;
  $('#wPrint').onclick = () => {
    const win = window.open('', '_blank');
    if (!win) { toast('المتصفح منع فتح نافذة الطبع'); return; }
    win.document.write(`<pre style="font-family:monospace;direction:rtl;font-size:14px">${esc(lines)}</pre>`);
    win.document.close(); win.focus(); win.print();
  };
}

// ===== التحصيل والفلوس: طرق الدفع والتحصيل =====
function methodChips(selected, idPrefix = 'pm') {
  const list = methods(state.settings);
  return `<div class="chips" id="${idPrefix}">
    ${list.map((m) => `<button type="button" class="chip${m.key === selected ? ' on' : ''}" data-method="${esc(m.key)}">${esc(m.name)}</button>`).join('')}
  </div>`;
}

function wireChips(root, idPrefix = 'pm') {
  const box = root.querySelector(`#${idPrefix}`);
  if (!box) return () => defaultMethod(state.settings);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-method]');
    if (!b) return;
    box.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === b));
  });
  return () => {
    const on = box.querySelector('.chip.on');
    return on ? on.dataset.method : defaultMethod(state.settings);
  };
}

/** المستندات القديمة اللي مفيهاش عملة: كانت بالجنيه (العملة الوحيدة قبل v412).
 *  بنثبّت الجنيه عليها مرة واحدة — من غير ما نلمس أي رقم. */
async function migrateDocCurrency() {
  const stores = ['orders', 'invoices', 'payments', 'expenses', 'purchases'];
  let changed = 0;
  for (const store of stores) {
    const rows = (state[store] || []);
    const touched = [];
    for (const r of rows) {
      if (r && !r.currency) { r.currency = 'EGP'; touched.push(r); changed += 1; }
    }
    for (const r of touched) { try { await db.put(store, r); } catch (e) { void e; } }
  }
  return changed;
}

async function saveCollection({ amount, method, invoice, note }) {
  const rec = collectionRecord({
    amount, method, invoiceId: invoice ? invoice.id : null,
    customerId: invoice ? invoice.customerId : null,
    orderId: invoice ? invoice.orderId : null,
    // الحساب من طريقة الدفع: نقدي → الخزنة، إنستاباي/تحويل/شيك → البنك
    accountId: accountForMethod(state.settings, method),
    note, workshopId: wid()
  });
  rec.currency = rec.currency || moneyCurrency().code;
  await db.put('payments', rec);
  state.payments = [...(state.payments || []), rec];
  if (invoice) {
    // مش بنزوّد «مدفوع» بإيدينا: بنعيد حسابها من المستندات بعد ما المستند اتسجل
    const next = applyDocumentedPaid(invoice, state.payments || [], state.returns || []);
    next.paymentMethod = method;
    next.currency = next.currency || moneyCurrency().code;
    await db.put('invoices', next);
    const i = state.invoices.findIndex((x) => x.id === invoice.id);
    if (i >= 0) state.invoices[i] = next;
    return next;
  }
  return rec;
}

/**
 * بند ١٤: عكس دفعة بمستند عكسي، مش مسح صامت.
 * الأصل بيفضل في السجل، والعكس بيمشي في نفس الحساب والفاتورة، والسبب بيتسجل.
 */
async function reverseCollection(paymentId) {
  const p = (state.payments || []).find((x) => x.id === paymentId);
  if (!p) return;
  const inv = p.invoiceId ? state.invoices.find((i) => i.id === p.invoiceId) : null;
  const reason = await new Promise((resolve) => {
    askSheet({
      title: t('common.reversal'),
      label: `سبب عكس ${egp(p.amount)}${inv ? ` من فاتورة ${inv.number}` : ''}`,
      value: '',
      placeholder: 'مثال: الدفعة اتسجلت مرتين',
      okText: 'اعمل السند العكسي',
      validate: (v) => (String(v || '').trim() ? null : 'اكتب سبب العكس'),
      onSave: (v) => resolve(String(v || '').trim()),
      onCancel: () => resolve(null)
    });
  });
  if (!reason) return;
  const rev = reversalRecord(p, { reason, workshopId: wid() });
  await db.put('payments', rev);
  state.payments = [...(state.payments || []), rev];
  if (inv) {
    const next = applyDocumentedPaid(inv, state.payments, state.returns || []);
    next.currency = next.currency || moneyCurrency().code;
    await db.put('invoices', next);
    const i = state.invoices.findIndex((x) => x.id === inv.id);
    if (i >= 0) state.invoices[i] = next;
  }
  toast('اتعمل سند عكسي — الأصل لسه في السجل');
  viewCollections();
}

function viewCollections() {
  setHeader('التحصيل والفلوس', '#/');
  const filter = state.payFilter || 'all';
  const all = (state.payments || []).filter((p) => filter === 'all' || (p.method || 'cash') === filter);
  const agg = collectionsByMethod(state.payments || [], state.settings, 'all');
  const shown = collectionsByMethod(all, state.settings, 'all');
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>إجمالي التحصيل</span><b>${egp(agg.total)}</b></div>
      ${agg.used.length ? agg.used.map((r) => `<div class="sum"><span>${esc(r.name)}</span><span>${egp(r.total)} · ${r.count}</span></div>`).join('') : '<div class="muted">مفيش تحصيل لسه</div>'}
    </div>
    <div class="tabs scroll" style="margin:0 4px 10px">
      <button class="btn" data-pfilter="all" aria-pressed="${filter === 'all'}">الكل</button>
      ${methods(state.settings).map((m) => `<button class="btn" data-pfilter="${esc(m.key)}" aria-pressed="${filter === m.key}">${esc(m.name)}</button>`).join('')}
    </div>
    <div class="list">
      ${all.length ? [...all].sort((a, b) => String(b.date).localeCompare(String(a.date))).map((p) => {
        const inv = state.invoices.find((i) => i.id === p.invoiceId);
        const isRev = p.kind === 'reversal';
        const undone = isRev ? null : reversalOf(state.payments || [], p.id);
        return `<div class="item">
          <div class="grow"><div class="name">${isRev ? t('common.reversal') + ' · ' : ''}${esc(methodName(state.settings, p.method))}${inv ? ` · فاتورة ${esc(String(inv.number))}` : ''}</div>
          <div class="sub">${esc(arDate(p.date))}${inv ? ' · ' + esc((inv.customer || {}).name || '') : ''}${p.note ? ' · ' + esc(p.note) : ''}${undone ? ' · <b>' + esc(t('common.reversed')) + '</b>' : ''}</div></div>
          <div class="amt"${isRev ? ' style="color:#b3261e"' : ''}>${egp(p.amount)}</div>
          ${isRev || undone ? '' : `<button class="btn" data-reverse="${esc(p.id)}" title="${esc(t('common.reversal'))}">${esc(t('common.reverse'))}</button>`}</div>`;
      }).join('') : '<div class="muted">مفيش حركات</div>'}
    </div>
    <div class="muted" style="text-align:center;margin:10px 0">المجموع المعروض: ${egp(shown.total)}</div>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelectorAll('[data-pfilter]').forEach((b) => {
    b.onclick = () => { state.payFilter = b.dataset.pfilter; viewCollections(); };
  });
  root.querySelectorAll('[data-reverse]').forEach((b) => {
    b.onclick = () => reverseCollection(b.dataset.reverse);
  });
}



// ===== الموردين: حساب لكل مورد وكشف حركة =====
// ===== مقارنة أسعار الموردين: نفس القطاع عند كل مورد، والأرخص والفرق =====
function viewPrices() {
  setHeader('مقارنة أسعار الموردين', '#/suppliers');
  const S = state.settings;
  const suppliers = state.suppliers || [];
  const cmp = compareSuppliers({ suppliers, prices: state.supplierPrices || [], profiles: S.profileSystems || {}, settings: S });
  const priced = cmp.filter((c) => c.pricedCount > 0);
  const covered = new Set(priced.map((c) => c.cheapestId).filter(Boolean));
  const cheapestCount = {};
  for (const c of priced) if (c.cheapestId) cheapestCount[c.cheapestId] = (cheapestCount[c.cheapestId] || 0) + 1;
  const best = Object.entries(cheapestCount).sort((a, b) => b[1] - a[1])[0];
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>${arDigits(priced.length)} قطاع فيه أسعار موردين</span><span class="muted">${arDigits(suppliers.length)} مورد</span></div>
      ${best ? `<div class="sum"><span>الأرخص في أكتر قطاعات</span><b>${esc((suppliers.find((s) => s.id === best[0]) || {}).name || '')} · ${arDigits(best[1])} قطاع</b></div>` : ''}
      <p class="muted" style="margin-top:8px">المقارنة على سعر المتر: سعر العود ÷ طول العود، أو سعر الكيلو × وزن المتر — عشان الأسعار تبقى على نفس الأساس. الأسعار بتتسجل من شاشة المورد، والبرنامج ما بيخترعش سعر مكان اللي مش متسجل.</p>
    </div>
    ${priced.length ? priced.map((c) => `<div class="card">
      <div class="sum"><span><b>${esc(c.name)}</b></span><span class="muted">${arDigits(c.pricedCount)} مورد بسعر</span></div>
      ${c.cheapestId ? `<div class="sum"><span>الأرخص</span><b>${esc((suppliers.find((s) => s.id === c.cheapestId) || {}).name || '')} · ${egp(c.cheapestPerM)}/م</b></div>` : ''}
      ${c.spreadPct != null ? `<div class="sum"><span>الفرق بين الأرخص والأغلى</span><span>${arDigits(c.spreadPct)}٪</span></div>` : ''}
      <div style="margin-top:8px">
        ${c.rows.map((r) => `<div class="sum">
          <span>${esc(r.supplierName || 'من غير اسم')}${r.cheapest ? ' <span class="badge">الأرخص</span>' : ''}</span>
          <span>${r.perM != null ? `${egp(r.perM)}/م${r.diffPct > 0 ? ' · +' + arDigits(r.diffPct) + '٪' : ''}` : esc(r.why || 'مش متسجل')}</span>
        </div>`).join('')}
      </div>
    </div>`).join('') : `<div class="card"><p class="muted">لسه مفيش أسعار موردين. افتح المورد وسجّل سعره لكل قطاع (بالعود أو بالكيلو) — وبعدها الشاشة دي بتوريك الأرخص والفرق.</p>
      <a class="btn block" href="#/suppliers">الموردين</a></div>`}
    <div class="card" id="priceExcel">
      <h2>${t('xl.title')}</h2>
      <p class="muted" style="margin:0 0 8px">${t('xl.note')}</p>
      <button class="btn block" type="button" id="spExport">${t('xl.export')}</button>
      <label class="btn block" style="margin-top:8px;text-align:center">${t('xl.import')}
        <input type="file" id="spImport" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" style="display:none">
      </label>
      <div id="spOut" class="muted" style="margin-top:8px;font-size:12px"></div>
    </div>
    <div class="card">
      <h2>توزيع أمر الشراء</h2>
      <p class="muted">التوزيع على الأرخص بيتعمل جوه أمر الشغل: افتح الأمر → «الشراء والقص» → «توزيع النواقص على الأرخص»، وتقدر تطبّقه على أمر الشراء بضغطة.</p>
    </div>
    <div style="height:12px"></div>`;
  const rootP = view();
  const spExport = rootP.querySelector('#spExport');
  if (spExport) spExport.onclick = async () => {
    try {
      const bytes = supplierPricesXlsx({ suppliers, prices: state.supplierPrices || [], profiles: S.profileSystems || {} });
      const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${t('xl.fileName')}-${todayISO()}.xlsx`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast(t('xl.exported'));
    } catch (err) { toast(t('xl.exportFail') + ': ' + err.message); }
  };
  const spImport = rootP.querySelector('#spImport');
  if (spImport) spImport.onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    const outEl = rootP.querySelector('#spOut');
    if (!file) return;
    e.target.value = '';
    try {
      outEl.textContent = t('xl.reading');
      const rows = await readFirstSheet(await file.arrayBuffer());
      const res = validateSupplierPriceRows(rows, { suppliers, profiles: S.profileSystems || {} });
      if (res.errors.length) {
        outEl.innerHTML = `<div style="color:#b03030">${t('xl.badRows', { n: arDigits(res.errors.length) })}</div>`
          + res.errors.slice(0, 8).map((x) => `<div>${t('xl.row', { n: arDigits(x.row) })}: ${esc(x.message)}</div>`).join('');
        return;
      }
      if (!res.ok.length) { outEl.textContent = t('xl.empty'); return; }
      let saved = 0;
      for (const row of res.ok) {
        const old = (state.supplierPrices || []).find((p) => p.supplierId === row.supplierId && p.profileSystem === row.profileSystem && p.role === row.role);
        const rec = { ...(old || {}), id: (old && old.id) || `sp-${Date.now().toString(36)}-${saved}`, workshopId: wid(), supplierId: row.supplierId, profileSystem: row.profileSystem, role: row.role, pricePerBar: row.pricePerBar, pricePerKg: row.pricePerKg, at: todayISO() };
        await db.put('supplierPrices', rec);
        state.supplierPrices = [...(state.supplierPrices || []).filter((p) => p.id !== rec.id), rec];
        saved++;
      }
      toast(t('xl.savedToast'));
      viewPrices();
      const fresh = view().querySelector('#spOut');
      if (fresh) fresh.innerHTML = `<div style="color:#1c7a4a">${t('xl.saved', { n: arDigits(saved) })}</div>`;
    } catch (err) {
      outEl.textContent = t('xl.readFail') + ': ' + err.message;
    }
  };
}

// رقم واتساب دولي من رقم مكتوب محلي (01… ← 201…). بيرجع null لو الرقم مش صالح.
function waNumber(phone) {
  const d = String(phone || '').replace(/\D/g, '');
  if (!d) return null;
  if (d.startsWith('20')) return d;
  if (d.startsWith('0')) return '20' + d.slice(1);
  if (d.length === 10) return '20' + d;
  return d;
}

function viewSuppliers() {
  setHeader('الموردين', '#/');
  const list = state.suppliers || [];
  const f = state.supplierFilter || (state.supplierFilter = { q: '', category: '', balance: '', sort: '' });
  // الفلتر والترتيب على نفس الرصيد الصافي اللي شاشة المورد بتوريه
  const movesOf = (s) => ({ ...supplierTotals(s, supplierMovesOf(s)), balance: supplierBalanceOf(s) });
  const res = filterSuppliers(list, movesOf, f);
  const cats = supplierCategories(list, state.settings);
  const sel = (v, cur) => (String(cur) === String(v) ? 'selected' : '');
  view().innerHTML = `
    <div class="card">
      <div class="field"><label>بحث</label><input id="sq" value="${esc(f.q)}" placeholder="اسم، تليفون، عنوان، نشاط"></div>
      <div class="row">
        <div style="flex:1"><label>${esc(t('sup.gov'))}</label><select id="sgov">
          <option value="" ${sel('', f.governorate)}>${esc(t('sup.govAll'))}</option>
          ${governoratesOf(list).map((g) => `<option value="${esc(g)}" ${sel(g, f.governorate)}>${esc(g)}</option>`).join('')}
        </select></div>
        <div style="flex:1"><label>النشاط</label><select id="scat">
          <option value="" ${sel('', f.category)}>كل الأنشطة</option>
          ${cats.map((c) => `<option value="${esc(c)}" ${sel(c, f.category)}>${esc(c)}</option>`).join('')}
        </select></div>
        <div style="flex:1"><label>الرصيد</label><select id="sbal">
          <option value="" ${sel('', f.balance)}>الكل</option>
          <option value="due" ${sel('due', f.balance)}>علينا للمورد</option>
          <option value="credit" ${sel('credit', f.balance)}>لينا عنده</option>
          <option value="zero" ${sel('zero', f.balance)}>مصفّر</option>
        </select></div>
      </div>
      <div class="sum"><span>النتيجة</span><span>${esc(res.total)} من ${esc(res.all)}</span></div>
      ${(() => {
        // مفيش أي رصيد مسجل؟ «مفيش حساب» — مش «٠ ج» كإنه رصيد حقيقي
        const any = Number(res.totalDue) !== 0 || Number(res.totalCredit) !== 0;
        return any
          ? `<div class="sum"><span>علينا للموردين في النتيجة</span><b>${egp(res.totalDue)}</b></div>
      <div class="sum"><span>لينا عندهم في النتيجة</span><span>${egp(Math.abs(res.totalCredit))}</span></div>`
          : `<p class="note">${t('sup.noAccount')}</p>`;
      })()}
      <a class="btn primary block" href="#/supplier/new" style="margin-top:10px">+ مورد جديد</a>
    </div>
    <div class="list">
      ${res.rows.length ? res.rows.map(({ supplier: s, balance }) => `<a class="item" href="#/supplier/${esc(s.id)}">
          <div class="grow"><div class="name">${esc(s.name)}${s.category ? ` <span class="muted" style="font-size:12px">· ${esc(s.category)}</span>` : ''}</div>
          <div class="sub">${esc(s.phone || '')}${s.city || s.governorate ? ` · ${esc([s.city, s.governorate].filter(Boolean).join(' · '))}` : ''}${s.address ? ` · ${esc(s.address)}` : ''}</div></div>
          <div class="amt" style="color:${balance > 0 ? 'var(--accent)' : 'var(--ok)'}">${egp(balance)}</div></a>`).join('')
        : `<div class="muted" style="padding:10px">${list.length ? 'مفيش مورد مطابق للفلتر' : 'مفيش موردين لسه'}</div>`}
    </div>`;
  const root = view();
  const apply = (key, val) => {
    state.supplierFilter[key] = val;
    viewSuppliers();
    if (key === 'q') {
      const el = view().querySelector('#sq');
      if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (e) { /* مش كل المتصفحات */ } }
    }
  };
  root.querySelector('#sq').oninput = (e) => apply('q', e.target.value);
  root.querySelector('#scat').onchange = (e) => apply('category', e.target.value);
  root.querySelector('#sbal').onchange = (e) => apply('balance', e.target.value);
  const govSel = root.querySelector('#sgov');
  if (govSel) govSel.onchange = (e) => apply('governorate', e.target.value);
}

function viewSupplierNew() {
  setHeader('مورد جديد', '#/suppliers');
  view().innerHTML = `
    <form id="supf">
      <div class="card">
        <div class="field"><label>الاسم</label><input name="name" required></div>
        <div class="field"><label>التليفون</label><input name="phone" inputmode="tel"></div>
        <div class="row">
          <div style="flex:1"><label>${esc(t('sup.gov'))}</label><input name="governorate" list="govList" placeholder="${esc(t('sup.govPh'))}">
            <datalist id="govList">${EG_GOVERNORATES.map((g) => `<option value="${esc(g)}"></option>`).join('')}</datalist></div>
          <div style="flex:1"><label>${esc(t('sup.city'))}</label><input name="city" placeholder="${esc(t('sup.cityPh'))}"></div>
        </div>
        <div class="field"><label>العنوان</label><input name="address"></div>
        <div class="field"><label>النشاط</label><input name="category" list="supCats" placeholder="قطاعات، زجاج، إكسسوار...">
          <datalist id="supCats">${supplierCategories(state.suppliers || [], state.settings).map((c) => `<option value="${esc(c)}"></option>`).join('')}</datalist></div>
        <div class="field"><label>رصيد افتتاحي (علينا للمورد)</label><input name="openingBalance" type="text" inputmode="decimal" value=""></div>
        <div class="field"><label>ملاحظات</label><input name="notes"></div>
      </div>
      <button class="btn primary block" type="submit">حفظ</button>
    </form>`;
  $('#supf').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const name = String(f.get('name') || '').trim();
    if (!name) { toast('اسم المورد مطلوب'); return; }
    const rec = {
      id: `sup-${Date.now().toString(36)}`, name,
      phone: String(f.get('phone') || '').trim(), address: String(f.get('address') || '').trim(),
      governorate: String(f.get('governorate') || '').trim(), city: String(f.get('city') || '').trim(),
      notes: String(f.get('notes') || '').trim(),
      category: String(f.get('category') || '').trim(),
      openingBalance: num(f.get('openingBalance')) || 0,
      workshopId: wid(), createdAt: new Date().toISOString()
    };
    await db.put('suppliers', rec);
    state.suppliers = [...(state.suppliers || []), rec];
    toast('اتضاف');
    permitLeaving(); // اتحفظ: مفيش كلام ضايع، ما نسألش المستخدم تاني
    location.hash = `#/supplier/${rec.id}`;
  });
}

function viewSupplier(id) {
  const s = (state.suppliers || []).find((x) => x.id === id);
  if (!s) { toast('المورد مش موجود'); location.hash = '#/suppliers'; return; }
  const st = supplierStOf(s);
  const retEff = supplierReturnEffect(st, state.returns || [], s.id);
  const stNet = { ...st, balance: retEff.balance };
  setHeader(s.name, '#/suppliers');
  view().innerHTML = `
    <div class="card">
      ${(() => { const w = supplierBalanceLabel(stNet.balance);
        return `<div class="sum"><span>${esc(w.label)}</span><b>${w.amount ? egp(w.amount) : '—'}</b></div>`; })()}
      ${retEff.credit ? `<div class="sum"><span>مرتجعات آجلة</span><span>${egpMinus(retEff.credit)}</span></div>` : ''}
      ${retEff.cash ? `<div class="sum"><span>مرتجعات نقدية (اتردّت)</span><span>${egp(retEff.cash)}</span></div>` : ''}
      <div class="sum"><span>مشتريات</span><span>${egp(st.purchases)}</span></div>
      <div class="sum"><span>مدفوع</span><span>${egp(st.paid)}</span></div>
      ${st.opening ? `<div class="sum"><span>رصيد افتتاحي</span><span>${egp(st.opening)}</span></div>` : ''}
      ${s.phone ? `<a class="btn block" href="tel:${esc(s.phone)}" style="margin-top:8px">اتصال</a>` : ''}
      ${s.phone && waNumber(s.phone) ? `<a class="btn block" id="supAskPrice" href="https://wa.me/${esc(waNumber(s.phone))}?text=${encodeURIComponent(t('sup.askPriceMsg', { n: (state.settings.workshop || {}).name || '' }))}" target="_blank" rel="noopener" style="margin-top:8px">${esc(t('sup.askPrice'))}</a>` : ''}
    </div>
    <div class="row" style="margin:0 4px 10px">
      <button class="btn primary" id="addPurchase" style="flex:1">+ مشتريات</button>
      <button class="btn" id="addPay" style="flex:1">سند دفع</button>
      <a class="btn" href="#/return/purchase/${esc(s.id)}" style="flex:1">مرتجع شراء</a>
    </div>
    <div class="card">
      <h2>أسعاره لكل قطاع</h2>
      <p class="muted">بتتسجل مرة واحدة، وأمر الشراء بيختار الأرخص تلقائي وتقدر تغيّره قبل الطباعة.</p>
      <a class="btn block" href="#/prices" style="margin:6px 0 10px">قارن أسعاره بباقي الموردين</a>
      ${Object.entries(state.settings.profileSystems || {}).filter(([k]) => k !== 'ref' || !state.settings.profileChoicesConfirmed).map(([k, ps]) => {
        const cur = supplierPrice(state.supplierPrices || [], s.id, k);
        return `<div class="row" style="margin-bottom:8px;align-items:flex-end">
          <div style="flex:1.4"><label>${esc(ps.name || k)}</label>
            <div class="muted" style="font-size:12px">${cur.pricePerBar > 0 || cur.pricePerKg > 0 ? 'مسجّل' : 'مش متسجل'}</div></div>
          <div style="width:110px"><label>سعر العود</label><input data-sp="${esc(k)}" data-spf="pricePerBar" type="text" inputmode="decimal" value="${cur.pricePerBar > 0 ? esc(cur.pricePerBar) : ''}" placeholder="—"></div>
          <div style="width:110px"><label>سعر الكيلو</label><input data-sp="${esc(k)}" data-spf="pricePerKg" type="text" inputmode="decimal" value="${cur.pricePerKg > 0 ? esc(cur.pricePerKg) : ''}" placeholder="—"></div>
        </div>`;
      }).join('')}
    </div>
    <div class="card">
      <h2>كشف الحساب</h2>
      ${st.rows.length ? st.rows.map((m) => `<div class="sum" style="align-items:flex-start">
        <span>${esc(arDate(m.date))} · ${m.kind === 'purchase' ? 'مشتريات' : 'دفع'}${m.kind !== 'purchase' ? ' · ' + esc(methodName(state.settings, m.method)) : ''}${m.note ? ' · ' + esc(m.note) : ''}
        ${(m.items || []).length ? `<div class="sub">${m.items.map((it) => `${esc(it.name || 'بند')} ${it.qty || ''}${it.qty ? '×' : ''}${it.unitPrice ? egp(it.unitPrice) : ''}`).join(' · ')}</div>` : ''}</span>
        <b>${egp(m.amount)} · ${egp(m.balance)}</b></div>`).join('') : '<div class="muted">مفيش حركات</div>'}
    </div>
    <div class="row" style="margin-bottom:10px">
      <button class="btn" id="stXlsx">Excel</button>
      <button class="btn" id="stPrint">طبع / PDF</button>
      <button class="btn primary" id="stWa">واتساب</button>
    </div>`;
  const root = view();
  root.querySelectorAll('[data-sp]').forEach((el) => {
    el.addEventListener('change', async () => {
      const psId = el.dataset.sp;
      const field = el.dataset.spf;
      const row = (state.supplierPrices || []).find((p) => p.supplierId === s.id && p.profileSystem === psId && p.role === '*')
        || { id: `sp-${s.id}-${psId}`, supplierId: s.id, profileSystem: psId, role: '*', workshopId: wid() };
      row[field] = pnum(el.value);
      row.updatedAt = new Date().toISOString();
      await db.put('supplierPrices', row);
      state.supplierPrices = [...(state.supplierPrices || []).filter((p) => p.id !== row.id), row];
      toast('اتحفظ سعر المورد');
    });
  });
  $('#addPurchase', root).onclick = () => openMoveSheet(s, 'purchase');
  $('#addPay', root).onclick = () => openMoveSheet(s, 'payment');
  const stRows = [
    ['التاريخ', 'الحركة', 'طريقة الدفع', 'المبلغ', 'الرصيد', 'ملاحظة', 'البند', 'الكمية', 'سعر الوحدة'],
    ...st.rows.flatMap((m) => {
      const head = [m.date, m.kind === 'purchase' ? 'مشتريات' : 'دفع',
        m.kind === 'purchase' ? '' : methodName(state.settings, m.method), m.amount, m.balance, m.note || ''];
      const its = (m.items || []).filter((it) => (it.name || '').trim());
      if (!its.length) return [[...head, '', '', '']];
      return its.map((it, i) => (i === 0 ? [...head, it.name, it.qty || '', it.unitPrice || '']
        : ['', '', '', '', '', '', it.name, it.qty || '', it.unitPrice || '']));
    }),
    [],
    ['الرصيد', '', '', '', st.balance]
  ];
  const stText = [
    `كشف حساب — ${s.name}`,
    `عليه ${egp(st.balance)} · مشتريات ${egp(st.purchases)} · مدفوع ${egp(st.paid)}`,
    ...st.rows.flatMap((m) => [
      `${m.date} · ${m.kind === 'purchase' ? 'مشتريات' : 'دفع'} ${egp(m.amount)} · الرصيد ${egp(m.balance)}`,
      ...(m.items || []).filter((it) => (it.name || '').trim()).map((it) => `   - ${it.name}${it.qty ? ` × ${it.qty}` : ''}${it.unitPrice ? ` · ${egp(it.unitPrice)}` : ''}`)
    ])
  ].join('\n');
  $('#stXlsx', root).onclick = () => exportXlsx(`كشف-${s.name}`, [{ name: 'كشف الحساب', rows: stRows }]);
  $('#stPrint', root).onclick = () => printPaper(`كشف حساب — ${s.name}`, stText);
  $('#stWa', root).onclick = () => shareText(`كشف حساب — ${s.name}`, stText);
}

function openMoveSheet(supplier, kind) {
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = `<div class="sheetbox">
    <h2 style="margin:0 0 10px">${kind === 'purchase' ? 'مشتريات من ' : 'سند دفع لـ'}${esc(supplier.name)}</h2>
    ${kind === 'purchase' ? `
      <div class="field"><label>بنود المشتريات (الكمية × سعر الوحدة)</label></div>
      <div id="mvItems"></div>
      <button class="btn block" id="mvAddItem" style="margin:2px 0 10px">+ بند</button>
      <div class="sum" style="margin-bottom:10px"><span>إجمالي البنود</span><span id="mvTotal">٠ ${esc(moneyCurrency().ar)}</span></div>
      <div class="field"><label>أو اكتب المبلغ على طول (من غير بنود)</label><input id="mvAmount" type="text" inputmode="decimal"></div>
    ` : `
      <div class="field"><label>المبلغ</label><input id="mvAmount" type="text" inputmode="decimal"></div>
      <div class="field"><label>طريقة الدفع</label>${methodChips(defaultMethod(state.settings), 'mvPm')}</div>
    `}
    <div class="field"><label>ملاحظة</label><input id="mvNote"></div>
    <button class="btn primary block" id="mvSave">حفظ</button>
    <button class="btn block" id="mvCancel" style="margin-top:8px">إلغاء</button>
  </div>`;
  document.body.appendChild(sheet);
  const getMethod = kind === 'payment' ? wireChips(sheet, 'mvPm') : () => null;
  // بنود المشتريات: كل بند اسم وكمية وسعر وحدة، والإجمالي بيتحسب لوحده
  const items = [];
  const itemsBox = sheet.querySelector('#mvItems');
  const redraw = () => {
    if (!itemsBox) return;
    itemsBox.innerHTML = items.map((it, i) => `<div class="row" data-item="${i}" style="gap:6px;margin-bottom:6px;align-items:flex-end">
      <div style="flex:2"><input data-f="name" placeholder="اسم البند" value="${esc(it.name || '')}"></div>
      <div style="flex:1"><input data-f="qty" type="text" inputmode="decimal" placeholder="عدد" value="${it.qty || ''}"></div>
      <div style="flex:1"><input data-f="unitPrice" type="text" inputmode="decimal" placeholder="سعر" value="${it.unitPrice || ''}"></div>
      <button class="btn" data-del="${i}" style="padding:6px 10px">×</button>
    </div>`).join('');
    const t = purchaseTotal(items);
    sheet.querySelector('#mvTotal').textContent = t > 0 ? `${egp(t)}` : '٠ ج';
  };
  const readItems = () => {
    if (!itemsBox) return;
    for (const row of itemsBox.querySelectorAll('[data-item]')) {
      const it = items[Number(row.dataset.item)];
      it.name = row.querySelector('[data-f="name"]').value;
      it.qty = num(row.querySelector('[data-f="qty"]').value) || 0;
      it.unitPrice = num(row.querySelector('[data-f="unitPrice"]').value) || 0;
    }
  };
  if (itemsBox) {
    itemsBox.oninput = () => { readItems(); redraw(); };
    itemsBox.onclick = (ev) => {
      const del = ev.target.closest('[data-del]');
      if (!del) return;
      items.splice(Number(del.dataset.del), 1);
      redraw();
    };
    sheet.querySelector('#mvAddItem').onclick = () => { readItems(); items.push({ name: '', qty: 1, unitPrice: 0 }); redraw(); };
  }
  sheet.querySelector('#mvCancel').onclick = () => sheet.remove();
  sheet.querySelector('#mvSave').onclick = async () => {
    readItems();
    const clean = items.filter((it) => (it.name || '').trim() || it.qty > 0 || it.unitPrice > 0);
    const fromItems = purchaseTotal(clean);
    const typed = num(sheet.querySelector('#mvAmount')?.value || 0);
    const amount = fromItems > 0 ? fromItems : typed;
    if (!(amount > 0)) { toast('المبلغ لازم أكبر من صفر'); return; }
    const note = sheet.querySelector('#mvNote').value || '';
    const rec = {
      id: `sm-${Date.now().toString(36)}`,
      supplierId: supplier.id, kind, amount,
      items: kind === 'purchase' ? clean : undefined,
      date: todayISO(),
      method: kind === 'payment' ? getMethod() : null,
      accountId: kind === 'payment' ? accountForMethod(state.settings, getMethod()) : null,
      note: note || (clean.length ? purchaseSummary(clean) : ''),
      workshopId: wid()
    };
    await db.put('supplierMoves', rec);
    state.supplierMoves = [...(state.supplierMoves || []), rec];
    sheet.remove();
    toast(kind === 'purchase' ? 'اتسجلت المشتريات' : 'اتسجل سند الدفع');
    viewSupplier(supplier.id);
  };
}

// ===== الرئيسية: شبكة أيقونات لكل حاجة التطبيق بيعملها =====
// كل كارت بيودّي لشاشته. الكارت اللي محتاج حاجة مش موجودة بيظهر مقفول وبسبب مكتوب.

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-6h5v6"/>',
  plus: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1.2"/><circle cx="4" cy="12" r="1.2"/><circle cx="4" cy="18" r="1.2"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 11a3 3 0 1 0 0-6"/><path d="M17 20c0-2.6 1.3-4.4 4-4.6"/>',
  layers: '<path d="M12 3.5 3.5 8 12 12.5 20.5 8 12 3.5Z"/><path d="M3.5 12 12 16.5 20.5 12"/><path d="M3.5 16 12 20.5 20.5 16"/>',
  cube: '<path d="M12 3.2 20 7.6v8.8L12 20.8 4 16.4V7.6l8-4.4Z"/><path d="M4 7.6 12 12l8-4.4M12 12v8.8"/>',
  bolt: '<path d="M13 3 5 13h5l-1 8 8-10h-5l1-8Z"/>',
  scissors: '<circle cx="6.5" cy="7" r="2.5"/><circle cx="6.5" cy="17" r="2.5"/><path d="M8.7 8.6 20 19M8.7 15.4 20 5"/>',
  factory: '<path d="M3 20V9l5 3V9l5 3V9l5 3v8H3Z"/><path d="M6.5 20v-3.5h3V20"/>',
  doc: '<path d="M6 3.5h7l5 5V20H6V3.5Z"/><path d="M13 3.5V9h5"/><path d="M9 13h6M9 16.5h4"/>',
  shield: '<path d="M12 3 5 6v6c0 4.2 3 7.3 7 9 4-1.7 7-4.8 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M4.9 7.8l1.9 1.1M17.2 15.1l1.9 1.1M4.9 16.2l1.9-1.1M17.2 8.9l1.9-1.1"/>',
  receipt: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2v-17Z"/><path d="M9 8h6M9 12h6"/>',
  hammer: '<path d="m14 4 6 6-3 3-6-6 3-3Z"/><path d="m11 7-7.5 7.5a2 2 0 0 0 0 3l2 2a2 2 0 0 0 3 0L16 12"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  wallet: '<rect x="3" y="6.5" width="18" height="12" rx="3"/><path d="M3 10.5h18"/><circle cx="16.5" cy="14.5" r="1.2"/>',
  building: '<path d="M4 20V6l8-3 8 3v14"/><path d="M9 20v-5h6v5"/><path d="M8 9h2M14 9h2M8 12.5h2M14 12.5h2"/>',
  truck: '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>',
  wrench: '<path d="M15 3a5 5 0 0 0-4.6 7L4 16.4V20h3.6l6.4-6.4A5 5 0 1 0 15 3Z"/><circle cx="16.5" cy="7.5" r="1.2"/>',
  image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10.5" r="1.6"/><path d="m4.5 17 5-5 3.5 3.5 2.5-2.5 4 4"/>',
  scale: '<path d="M12 4v16M7 20h10M4 8h16"/><path d="M4 8 1.5 14h5L4 8Z"/><path d="m20 8-2.5 6h5L20 8Z"/>',
  box: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M3.5 11.5h17M12 7.5v12"/>'
};

const icon = (name, size = 46, muted = false) => {
  const glyph = ICONS[name] || ICONS.cube;
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true" focusable="false">
    <g filter="url(#tileShadow)"><rect x="4.5" y="4.5" width="39" height="39" rx="12.5" fill="url(#${muted ? 'tileMuted' : 'tileG'})"/></g>
    <rect x="4.5" y="4.5" width="39" height="39" rx="12.5" fill="url(#glossG)"/>
    <rect x="5.1" y="5.1" width="37.8" height="37.8" rx="12" fill="none" stroke="#ffffff" stroke-opacity=".3" stroke-width="1"/>
    <g transform="translate(12,12)" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" filter="url(#glyphShadow)">${glyph}</g>
  </svg>`;
};

const openOrders = () => state.orders.filter((o) => !o.invoiceId);
const firstOrder = (fn) => (state.orders.find(fn) || {}).id;

function homeItems() {
  const noOrders = state.orders.length ? null : 'مفيش أمر شغل لسه';
  const noCustomers = state.customers.length ? null : 'مفيش عميل لسه — ابدأ بعميل';
  return [
    { key: 'new', name: 'أمر شغل جديد', icon: 'plus', href: '#/order/new', hint: 'مقاس وسعر في دقيقة' },
    { key: 'quickkitchen', name: 'مطبخ سريع', icon: 'plus', href: '#/kitchen-simple', hint: 'كل درفة ومقاسها — القطع والتكلفة' },
    { key: 'unit', name: t('uent.title'), icon: 'cube', href: '#/unit', hint: 'مقاس · درفة · مساحة — في ٤ لمسات' },
    { key: 'unitTpl', name: t('tpl.title'), icon: 'layers', href: '#/unit/templates', hint: 'قوالب محفوظة تاستخدمها تاني' },
    { key: 'shutter', name: t('sh.title'), icon: 'layers', href: '#/shutter', hint: 'تقرير الإكسسوارات لكل مقاس' },
    { key: 'shading', name: t('shd.title'), icon: 'scissors', href: '#/shading', hint: 'بليسيه وتند · رسم ونتيجة فورًا' },
    { key: 'angles', name: t('ang.title'), icon: 'scale', href: '#/angles', hint: 'دورانات · ركنة · شطرات · منشار' },
    { key: 'rooms', name: t('room.title'), icon: 'cube', href: '#/rooms', hint: `${(state.rooms || []).length} ${t('room.count')}` },
    { key: 'designs', name: t('design.title'), icon: 'layers', href: '#/designs', hint: `${(state.designs || []).length}` },
    { key: 'orders', name: 'أوامر الشغل', icon: 'list', href: '#/orders', hint: `${state.orders.length} أمر` },
    { key: 'pipeline', name: 'فرص البيع', icon: 'list', href: '#/pipeline', hint: `${(state.leads || []).filter((l) => PIPE_OPEN.includes(l.stage)).length} فرصة مفتوحة` },
    { key: 'customers', name: 'العملاء', icon: 'users', href: '#/customers', hint: `${state.customers.length} عميل` },
    { key: 'invoices', name: 'الفواتير', icon: 'receipt', href: '#/invoices', hint: `${state.invoices.length} فاتورة`, blocked: state.invoices.length ? null : 'مفيش فواتير لسه' },
    { key: 'collections', name: 'التحصيل والفلوس', icon: 'receipt', href: '#/collections', hint: 'نقدي وانستا باي ومحفظة' },
    { key: 'suppliers', name: 'الموردين', icon: 'truck', href: '#/suppliers', hint: `${(state.suppliers || []).length} مورد` },
    { key: 'gallery', name: 'معرض الأعمال', icon: 'image', href: '#/gallery', hint: `${(state.gallery || []).length} صورة للعملاء` },
    { key: 'prices', name: 'مقارنة أسعار الموردين', icon: 'scale', href: '#/prices', hint: 'الأرخص لكل قطاع' },
    { key: 'types', name: 'أنواع الشغل', icon: 'layers', href: '#/settings/types', hint: 'قياس وسعر وهالك' },
    { key: 'materials', name: 'الخامات والقطاعات', icon: 'cube', href: '#/settings/materials', hint: 'ألوميتال وPVC وأكريليك' },
    { key: 'consumables', name: 'المستهلكات', icon: 'bolt', href: '#/settings/consumables', hint: 'مسامير وحشو وكاوتش' },
    { key: 'accessories', name: 'الإكسسوارات والزجاج', icon: 'box', href: '#/accessories', hint: `${catalogOf(state.settings || {}).length} صنف بالصور` },
    { key: 'profiles', name: 'القطاعات والتخصيم', icon: 'cube', href: '#/settings/profiles', hint: 'أكواد وأوزان وأسعار' },
    {
      key: 'matreport', name: 'تقرير المواد', icon: 'doc',
      href: noOrders ? null : `#/order/${(openOrders()[0] || state.orders[0]).id}/materials`,
      hint: 'المواد اللي هتشتريها', blocked: noOrders
    },
    {
      key: 'cut', name: 'قايمة القص', icon: 'scissors',
      href: noOrders ? null : `#/order/${openOrders()[0] ? openOrders()[0].id : state.orders[0].id}/cut`,
      hint: 'أطوال وزوايا القص', blocked: noOrders
    },
    {
      key: 'agreement', name: 'ورقة الاتفاق', icon: 'doc',
      href: noOrders ? null : `#/order/${state.orders[0].id}/agreement`,
      hint: 'اتفاق قبل التصنيع', blocked: noOrders
    },
    {
      key: 'warranty', name: 'الضمان', icon: 'shield',
      href: null, hint: 'مدة وكارت ضمان',
      blocked: state.orders.some((o) => o.deliveredAt) ? null : 'مفيش شغل مسلَّم لسه',
      onOpen: () => {
        const o = state.orders.find((x) => x.deliveredAt);
        if (o) location.hash = `#/order/${o.id}/warranty`;
      }
    },
    { key: 'workshop', name: 'الورشة', icon: 'factory', href: '#/shop', hint: 'حساب وربح الورشة' },
    { key: 'workers', name: 'الصنايعية', icon: 'hammer', href: '#/workers', hint: `${state.workers.length} صنايعي` },
    { key: 'attendance', name: 'الحضور والغياب', icon: 'calendar', href: '#/attendance', hint: 'يومية الشهر' },
    { key: 'expenses', name: 'المصاريف', icon: 'wallet', href: '#/expenses', hint: 'كهربا وإيجار ونقل' },
    { key: 'maintenance', name: 'الصيانة', icon: 'wrench', href: '#/maintenance', hint: 'طلبات وزيارات' },
    { key: 'workshops', name: 'الورش المتعددة', icon: 'building', href: '#/workshops', hint: `${state.workshops.length} ورشة` },
    { key: 'settings', name: 'الإعدادات', icon: 'gear', href: '#/settings', hint: 'بيانات الورشة' }
  ];
}

// أسعار ناقصة: الورشة الجديدة تشوف إيه اللي لازم تدخله الأول، مش «مش متسجل» في كل شاشة
function setupGaps() {
  const s = state.settings || {};
  const gaps = [];
  if (!((s.pricing || {}).salePerM2 > 0)) gaps.push({ name: 'سعر الورشة للمتر', href: '#/settings', why: 'من غيره مفيش سعر عميل' });
  const profiles = Object.values(s.profileSystems || {});
  const noPrice = profiles.filter((ps) => !(pnum(ps.pricePerM) > 0) && !(pnum(ps.pricePerKg) > 0));
  if (noPrice.length) gaps.push({ name: `${noPrice.length} قطاع من غير سعر`, href: '#/settings/profiles', why: 'سعر المتر أو الكيلو' });
  const acc = Object.values(s.accessories || {});
  const accNo = acc.filter((a) => !(pnum(a.price) > 0));
  if (accNo.length) gaps.push({ name: `${accNo.length} مستهلك من غير سعر`, href: '#/settings/consumables', why: 'مسامير وكاوتش وحشو' });
  const glassNo = Object.values(s.glass || {}).filter((g) => !(pnum(g.pricePerM2) > 0));
  if (glassNo.length) gaps.push({ name: `${glassNo.length} نوع زجاج من غير سعر`, href: '#/settings/materials', why: 'سعر المتر' });
  return gaps;
}

// ملخص النهاردة: مستحق اليوم، متأخر، جاهز يبدأ، ومستني خامات — كله من بيانات الأوامر
function todayCardHtml() {
  let s = null;
  try { s = todaySummary({ orders: state.orders || [], requests: state.purchaseRequests || [], deliveries: state.deliveries || [], settings: state.settings || {}, today: todayISO() }); } catch (e) { void e; return ''; }
  if (!s) return '';
  const shown = new Set();
  const group = (label, rows, detail, extra = '') => {
    if (!rows.length) return '';
    const list = rows.slice(0, 4);
    for (const r of list) shown.add(r.id);
    return `<div style="margin-top:8px"><div class="muted" style="font-size:12px">${label} (${arDigits(rows.length)})${extra}</div>
    ${list.map((r) => `<a class="item" href="#/order/${esc(r.id)}" style="text-decoration:none;color:inherit">
      <div class="grow"><div class="name">${esc(r.name)}</div><div class="sub">${esc(detail(r))}</div></div><div class="amt">›</div></a>`).join('')}</div>`;
  };
  const due = group(t('today.due'), s.dueToday, (r) => (r.at ? r.at : t('today.due')));
  const lateG = group(t('today.late'), s.late, (r) => r.detail);
  const readyG = group(t('today.ready'), s.ready, () => t('today.ready'));
  // «مستني خامات» بتعرض بس اللي مش ظاهر فوقها، وبتقول قد إيه منها ظاهر فوق
  const above = s.waiting.filter((r) => shown.has(r.id)).length;
  const waitingG = group(t('today.waiting'), s.waiting.filter((r) => !shown.has(r.id)), (r) => t('today.open', { n: arDigits(r.open) }), above ? ' · ' + t('today.moreAbove', { n: arDigits(above) }) : '');
  const body = due + lateG + readyG + waitingG;
  return `<div class="card" id="todayCard">
    <div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">${t('today.title')}</h2><a href="#/orders" style="font-size:13px;color:var(--teal);text-decoration:none">${t('today.all')}</a></div>
    ${body || `<p class="muted" style="margin:8px 0 0">${t('today.none')}</p>`}
  </div>`;
}

function viewHome() {
  setHeader(t('nav.home'), null);
  const items = homeItems();
  const big = [
    { key: 'new', label: t('home.bigNew'), href: '#/order/new', icon: 'plus' },
    { key: 'orders', label: t('home.bigWorking'), href: '#/orders', icon: 'list' },
    { key: 'collections', label: t('home.bigMoney'), href: '#/collections', icon: 'receipt' }
  ];
  const rest = items.filter((it) => !big.some((b) => b.key === it.key));
  // اللي بيتستخدم كل يوم بيبان على طول، والباقي تحت «زيادة»
  // اللي بيظهر فوق ككارت مصوّر مش بيتكرر تاني في شبكة الأيقونات —
  // مينا: «في أيقونات متكررة في الرئيسية».
  // اللي بيظهر فوق ككارت مصوّر مش بيتكرر تحت — بالمكان (href) مش بالاسم
  const shownAsCard = new Set(['#/angles', '#/unit', '#/order/new', '#/shading', '#/shutter', '#/designs', '#/sheets', '#/store', '#/customers', '#/gallery', '#/heights', '#/settings/kitchen']);
  const dupOfCard = (it) => shownAsCard.has(String(it.href || ''));
  const TOP = ['customers', 'unit', 'shading', 'shutter', 'angles', 'suppliers', 'designs', 'settings'].filter((k) => !shownAsCard.has(`#/${k}`));
  const top = TOP.map((k) => rest.find((it) => it.key === k)).filter(Boolean);
  const more = rest.filter((it) => !top.includes(it) && !dupOfCard(it));
  const miniTile = (it) => {
    const off = !!it.blocked;
    const tag = off ? 'div' : 'a';
    return `<${tag} class="mini${off ? ' off' : ''}" ${off ? '' : `href="${esc(it.href || '#')}"`} ${it.onOpen && !off ? `data-open="${esc(it.key)}"` : ''}>
      <span class="micon">${icon(it.icon, 30, off)}</span>
      <span class="mname">${esc(it.name)}</span>
    </${tag}>`;
  };
  const stale = backupWarning(state.lastSnapshot || null, { days: 7 });
  // تخزين النسخ فشل: الورشة لازم تعرف إن الحماية مش شغالة، مش تعتمد على نسخ مش موجودة
  const snapBroken = storageFailed() || !!state.snapshotError;
  view().innerHTML = `
    ${snapBroken ? `<a class="stalebar" href="#/settings">${t('home.snapshotFailed')}</a>` : ''}
    ${stale.show ? `<a class="stalebar" href="#/settings">${t('home.backupStale')}</a>` : ''}
    ${homeGrid()}
    <div class="home3">
      ${big.map((b) => `<a class="h3" href="${b.href}"><span class="h3i">${icon(b.icon, 60)}</span><span class="h3n">${esc(b.label)}</span></a>`).join('')}
    </div>
    <div class="minigrid">
      ${top.map((it) => miniTile(it)).join('')}
      ${more.length ? `<details class="morewrap"><summary class="mini more"><span class="micon">${icon('plus', 30)}</span><span class="mname">${t('home.more')}</span></summary>
        <div class="minigrid" style="margin-top:8px">${more.map((it) => miniTile(it)).join('')}</div></details>` : ''}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  for (const el of root.querySelectorAll('[data-open]')) {
    el.onclick = (e) => {
      e.preventDefault();
      const it = items.find((x) => x.key === el.dataset.open);
      if (it && it.onOpen) it.onOpen();
    };
  }
}

// ===== المستهلكات: قايمة بنود بأسمائها ووحداتها وأسعارها =====
function viewConsumables() {
  const acc = state.settings.accessories || (state.settings.accessories = {});
  setHeader('المستهلكات', '#/');
  const rows = Object.entries(acc).map(([k, a], i) => `<div class="card" data-acc="${esc(k)}" style="margin-bottom:8px">
    <div class="field"><label>الاسم</label><input data-f="name" value="${esc(a.name || k)}"></div>
    <div class="row">
      <div style="flex:1"><label>الوحدة</label><input data-f="unit" value="${esc(a.unit || 'قطعة')}"></div>
      <div style="flex:1"><label>السعر (فاضي = مش متسجل)</label><input data-f="price" type="text" inputmode="decimal" value="${a.price > 0 ? esc(a.price) : ''}"></div>
    </div>
  </div>`).join('');
  view().innerHTML = `
    <p class="note" style="margin:0 4px 10px">بنود بتتستهلك مع الشغل. نوع الشغل بيقول كل وحدة بتاخد منها قد إيه.</p>
    <a class="btn block" href="#/accessories" style="margin-bottom:10px">كتالوج الإكسسوارات والزجاج (صور وأكواد ومخزون)</a>
    <div id="accList">${rows || '<div class="muted">مفيش بنود</div>'}</div>
    <div class="card">
      <h2>بند جديد</h2>
      <div class="field"><label>الاسم</label><input id="newName" placeholder="مثال: شريط لاصق"></div>
      <div class="row">
        <div style="flex:1"><label>الوحدة</label><input id="newUnit" value="قطعة"></div>
        <div style="flex:1"><label>السعر</label><input id="newPrice" type="text" inputmode="decimal"></div>
      </div>
      <button class="btn block" id="addAcc" style="margin-top:10px">+ إضافة</button>
    </div>
    <div class="card">
      <h2>لزق قايمة أسعار</h2>
      <p class="note" style="margin:0 0 8px">كل سطر: اسم البند وجنبه السعر. بيطابق بالاسم ويحدّث السعر، والجديد بيتضاف.</p>
      <textarea id="accImport" rows="6" placeholder="كاوتش متر 12.5&#10;شريط لاصق 45&#10;مسامير كيلو 38"></textarea>
      <button class="btn block" id="accImportBtn" style="margin-top:8px">استورد الأسعار</button>
      <div class="muted" id="accImportOut" style="margin-top:8px"></div>
    </div>
    <button class="btn primary block" id="saveAcc">حفظ</button>
    <div style="height:12px"></div>`;
  const root = view();
  const save = async () => {
    for (const card of root.querySelectorAll('[data-acc]')) {
      const key = card.dataset.acc;
      const a = acc[key];
      if (!a) continue;
      a.name = card.querySelector('[data-f="name"]').value || a.name;
      a.unit = card.querySelector('[data-f="unit"]').value || a.unit;
      const p = card.querySelector('[data-f="price"]').value;
      a.price = p === '' ? null : Number(p);
    }
    await saveWorkshop();
    await db.saveSettings(state.settings);
  };
  $('#accImportBtn', root).onclick = async () => {
    await save(); // الأسعار المكتوبة فوق متضيعش قبل الاستيراد
    const res = parseConsumablePrices($('#accImport', root).value);
    if (!res.rows.length) {
      $('#accImportOut', root).textContent = res.errors.length ? res.errors.join(' · ') : 'مفيش سطور فيها سعر';
      return;
    }
    const out = applyConsumablePrices(state.settings.accessories || {}, res.rows);
    state.settings.accessories = out.accessories;
    await saveWorkshop();
    await db.saveSettings(state.settings);
    const msg = `اتحدّث ${out.updated} سعر، واتضاف ${out.added} بند${res.errors.length ? ' · ' + res.errors.join(' · ') : ''}`;
    toast('المستهلكات اتحدّثت');
    viewConsumables();
    const box = $('#accImportOut');
    if (box) box.textContent = msg;
  };
  $('#addAcc', root).onclick = async () => {
    const name = ($('#newName', root).value || '').trim();
    if (!name) { toast('اسم البند مطلوب'); return; }
    const price = $('#newPrice', root).value;
    acc[`a_${Date.now().toString(36)}`] = { name, unit: ($('#newUnit', root).value || 'قطعة').trim(), price: price === '' ? null : Number(price) };
    await save();
    toast('اتضاف');
    viewConsumables();
  };
  $('#saveAcc', root).onclick = async () => { await save(); toast('تم الحفظ'); location.hash = '#/'; };
}

// ===== الفواتير =====
function viewInvoices() {
  setHeader(t('inv.title'), '#/');
  // الحالة والمدفوع من المستندات زي شاشة الفاتورة — كان بيقرا الحالة المخزّنة على الصف،
  // ودفعة بعد الإنشاء أو مرتجع كانوا بيخلّوا القايمة تقول «عليها باقي» والشاشة تقول «مدفوعة».
  const docs = billingDocs();
  const list = [...state.invoices]
    .map((i) => withDocumentedPaid(i, docs.payments, docs.returns))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  view().innerHTML = list.length ? `<div class="list">${list.map((i) => `<a class="item" href="#/invoice/${esc(i.id)}">
      <div class="grow"><div class="name">${t('inv.no', { n: esc(String(i.number)) })}</div>
      <div class="sub">${esc(arDate(i.date))} · ${esc((i.customer || {}).name || '')} · ${esc(STATUS_LABEL[i.status] || '')}${i.remaining ? ' · ' + egp(i.remaining) : ''}</div></div>
      <div class="amt">${i.total == null ? '—' : egp(i.total)}</div></a>`).join('')}</div>`
    : `<div class="card"><p class="muted">${t('inv.empty')}</p></div>`;
}

// ===== قايمة القص: كل قطعة، طولها الصافي، زاويتها، والطول المطلوب قصه =====

function cutListOf(order) {
  const computed = computeOrder(applyColourPrices(draftFromOrder(order), state.settings), state.settings);
  return computed.cut || null;
}

// ===== رسمة التقطيع: كل عود بأعمدة ملوّنة بطول كل قطعة، والفراغ والباقي =====
// اللون بيتكرر مع نفس الطول، فالقطعة اللي ليها توأم على نفس العود بتبان بنفس اللون.
const CUT_COLORS = ['#2f7d7a', '#c98b3a', '#6a8fbf', '#a86b8f', '#7d9a52', '#c25f4d', '#8a7fb5', '#4f8a8b', '#b08968', '#5b7c99'];
const cmOf = (mm) => Math.round(Number(mm) / 10);

function barDiagram(plan) {
  const L = Number(plan.barLengthMm) || 1;
  const byLen = new Map();
  const parts = [];
  const trimPct = ((Number(plan.trimMm) || 0) / L) * 100;
  if (trimPct > 0) parts.push(`<span class="bar-seg trim" style="flex:0 0 ${trimPct}%" title="قص الطرف"></span>`);
  const n = plan.pieces.length;
  const perKerf = n > 1 ? (Number(plan.kerfMm) || 0) / (n - 1) : 0;
  plan.pieces.forEach((p, i) => {
    if (!byLen.has(p.lengthMm)) byLen.set(p.lengthMm, byLen.size % CUT_COLORS.length);
    const pct = (p.lengthMm / L) * 100;
    parts.push(`<span class="bar-seg" style="flex:0 0 ${pct}%;background:${CUT_COLORS[byLen.get(p.lengthMm)]}" title="${cmOf(p.lengthMm)} سم">${pct > 6 ? cmOf(p.lengthMm) : ''}</span>`);
    if (i < n - 1 && perKerf > 0) parts.push(`<span class="bar-kerf" style="flex:0 0 ${(perKerf / L) * 100}%"></span>`);
  });
  const offPct = ((Number(plan.offcutMm) || 0) / L) * 100;
  if (offPct > 0) {
    parts.push(`<span class="bar-seg off${plan.reusable ? ' use' : ''}" style="flex:0 0 ${offPct}%" title="باقي ${cmOf(plan.offcutMm)} سم">${offPct > 6 ? cmOf(plan.offcutMm) : ''}</span>`);
  }
  return `<div class="bar-strip" dir="ltr">${parts.join('')}</div>`;
}

function barRow(plan) {
  return `<div class="bar-row">
    <div class="bar-meta"><span>عود ${esc(plan.index)}</span>
      <span class="muted">${esc(plan.method)} · ${plan.pieces.length} قطعة · هالك ${plan.wastePct}٪${plan.reusable ? ' · باقي ينفع' : ''}</span></div>
    ${barDiagram(plan)}
  </div>`;
}

// رسمة اللوح: كل قطعة بمقاسها في مكانها، والباقي هو الهالك
function sheetDiagram(plan) {
  const W = Number(plan.sheetW) || 1;
  const H = Number(plan.sheetH) || 1;
  return `<div class="sheet-map" dir="ltr">
    ${plan.sheets.map((sh) => `<div class="sheet-box" style="aspect-ratio:${W} / ${H}">
      ${sh.pieces.map((p) => `<span class="sheet-piece" style="left:${(p.x / W) * 100}%;top:${(p.y / H) * 100}%;width:${(p.wMm / W) * 100}%;height:${(p.hMm / H) * 100}%">${cmOf(p.wMm)}×${cmOf(p.hMm)}</span>`).join('')}
      <span class="sheet-tag">لوح ${esc(sh.index)} · هالك ${sh.wastePct}٪</span>
    </div>`).join('')}
  </div>`;
}

function viewCut(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) { toast('الأمر مش موجود'); location.hash = '#/orders'; return; }
  const computed = computeOrder(applyColourPrices(draftFromOrder(order), state.settings), state.settings);
  const cut = computed.cut || null;
  const sheetItems = (computed.items || []).filter((it) => it.kind === 'sheets' && it.sheetPlan);
  setHeader('قايمة القص', `#/order/${orderId}`);
  if (!cut && !sheetItems.length) {
    // الخطأ بيوديه مكانه: ناقص تخصيم؟ على مقاسات القطاع نفسه. غير كده على اختيار القطاع.
    const dedLink = (computed.missingDeduction && computed.missingDeduction.systemKey)
      ? `<a class="btn block" href="#/settings/profile/${esc(computed.missingDeduction.systemKey)}">${esc(t('ded.enter'))}</a>` : '';
    view().innerHTML = `<div class="card"><p>${esc(computed.error || 'مفيش قطع في الأمر ده — ضيف وحدة بمقاس أول.')}</p>${computed.error?(dedLink || `<a class="btn block" href="#/settings/profile-setup">${t('ded.choose')}</a>`):''}</div>`;
    return;
  }
  const text = cut ? [
    `قايمة القص — ${(order.customer || {}).name || ''} — ${order.date}`,
    ...cut.rows.map((r) => `${r.label} ${roleAr(r.role)} | صافي ${r.netMm} مم | زاوية ${r.angleDeg}° | طول القص ${r.cutMm} مم | عدد ${r.count}`),
    ...(order.units || []).filter((u) => u.openDir).map((u) => t('open.cutLine', { dir: openDirName(u.openDir), n: u.leaves || 1 })),
    `إجمالي القص ${cut.totalCutM} م (صافي ${cut.totalNetM} م، بدلات ${cut.allowanceM} م) — ${cut.bars} عود`,
    `الهالك ${cut.wastePct}٪ (${cmOf(cut.wasteMm)} سم قطاعات) — بواقي تنفع ${cmOf(cut.reusableMm)} سم`
  ].join('\n') : '';
  const sheetsSummary = sheetItems.length
    ? `<div class="sum"><span>ألواح</span><b>${sheetItems.reduce((a, s) => a + s.sheets, 0)} لوح</b></div>`
    : '';
  view().innerHTML = `
    ${cut ? `<div class="card">
      <div class="sum"><span>إجمالي القص</span><b>${cut.totalCutM} م</b></div>
      <div class="sum"><span>صافي</span><span>${cut.totalNetM} م</span></div>
      <div class="sum"><span>بدلات الزاويه</span><span>${cut.allowanceM} م</span></div>
      <div class="sum"><span>أعواد</span><span>${cut.bars} عود</span></div>
      <div class="sum"><span>${esc(t('waste.total'))}</span><b>${arDigits(cut.wastePct)}٪</b></div>
      <div class="sum"><span>${esc(t('waste.reusable'))}</span><span>${arDigits(cut.reusablePct != null ? cut.reusablePct : 0)}٪ · ${arDigits(cmOf(cut.reusableMm))} ${esc(t('waste.cm'))}</span></div>
      <div class="sum"><span>${esc(t('waste.scrap'))}</span><b>${arDigits(cut.scrapPct != null ? cut.scrapPct : cut.wastePct)}٪</b></div>
      ${sheetsSummary}
      <p class="muted">${esc(t('waste.note'))}</p>
    </div>` : `<div class="card">${sheetsSummary}</div>`}
    ${cut ? cut.packs.filter((pk) => pk.barCount > 0).map((pk) => `<div class="card">
      <h2>${esc(pk.psName || '')} — ${esc(roleAr(pk.role))}${pk.color ? ' · ' + esc(pk.color) : ''}</h2>
      <div class="sum"><span>الأعواد</span><span>${pk.barCount} × ${cmOf(pk.barLengthMm)} سم</span></div>
      <div class="sum"><span>طريقة القص</span><span>${esc([...new Set((pk.plans || []).map((x) => x.method))].join(' · ') || '—')}</span></div>
      <div class="sum"><span>هالك القطاع</span><b>${pk.wastePct}٪</b></div>
      ${(pk.plans || []).map((pl) => barRow(pl)).join('')}
    </div>`).join('') : ''}
    ${sheetItems.map((it) => `<div class="card">
      <h2>${esc(it.name)} — ${esc(it.materialName)}</h2>
      <div class="sum"><span>مقاس الوحدة</span><span>${it.sheetPlan.pieceWCm} × ${it.sheetPlan.pieceHCm} سم</span></div>
      <div class="sum"><span>القطع</span><span>${it.pieceCount} قطعة</span></div>
      <div class="sum"><span>الألواح</span><b>${it.sheets} × ${cmOf(it.sheetPlan.sheetW)} × ${cmOf(it.sheetPlan.sheetH)} سم</b></div>
      <div class="sum"><span>هالك التقطيع</span><b>${it.sheetPlan.wastePct}٪</b></div>
      ${it.sheetPlan.wastePct > 0 ? sheetDiagram(it.sheetPlan) : ''}
    </div>`).join('')}
    ${cut ? `<div class="card">
      <h2>القطع بالطول والزاوية</h2>
      ${cut.rows.map((r) => `<div class="item" style="margin-bottom:6px">
        <div class="grow"><div class="name">${esc(r.label)} — ${esc(roleAr(r.role))}</div>
        <div class="sub">صافي ${r.netMm} مم · طول القص ${r.cutMm} مم (زاوية ${r.angleDeg}°${r.trimMm > 0 ? ` + سماحية ${r.trimMm} مم لكل طرف` : ''}) · عدد ${r.count}</div></div>
        <div class="amt">${r.cutMm} مم</div></div>`).join('')}
    </div>` : ''}
    ${cut ? `<button class="btn block" id="printCut">طبع</button>
    <button class="btn primary block" id="xlsxCut" style="margin-top:8px">تصدير Excel</button>
    <button class="btn block" id="shareCut" style="margin-top:8px">تشير على واتساب</button>` : ''}`;
  const root = view();
  if (!cut) return;
  $('#printCut', root).onclick = () => {
    const w = window.open('', '_blank');
    if (!w) { toast('المتصفح منع فتح نافذة الطبع'); return; }
    w.document.write(`<pre style="font-family:monospace;direction:rtl;font-size:14px">${esc(text)}</pre>`);
    w.document.close(); w.focus(); w.print();
  };
  $('#xlsxCut', root).onclick = () => exportXlsx(`قص-${(order.customer || {}).name || order.date}`, [{
    name: 'قايمة القص',
    rows: [['البند', 'الجزء', 'صافي مم', 'زاوية', 'بدل مم', 'القص مم', 'العدد'],
      ...cut.rows.map((r) => [r.label, roleAr(r.role), r.netMm, r.angleDeg, r.allowanceMm, r.cutMm, r.count]),
      [],
      ['الإجمالي', '', cut.totalNetM, '', cut.allowanceM, cut.totalCutM, cut.bars + ' عود']],
    ...(cut.packs.length ? [{
      name: 'الأعواد',
      rows: [['القطاع', 'الجزء', 'عود', 'طريقة القص', 'القطع (سم)', 'باقي (سم)', 'هالك ٪'],
        ...cut.packs.flatMap((pk) => (pk.plans || []).map((pl) => [
          pk.psName || '', roleAr(pk.role), pl.index, pl.method,
          pl.pieces.map((x) => cmOf(x.lengthMm)).join(' · '), cmOf(pl.offcutMm), pl.wastePct
        ]))],
    }] : [])
  }]);
  $('#shareCut', root).onclick = async () => {
    try {
      if (navigator.share) { await navigator.share({ text }); }
      else { await navigator.clipboard.writeText(text); toast('اتنسخت — الصقها في واتساب'); }
    } catch (err) { void err; }
  };
}

// ===== أنواع الشغل والخامات: كلها بيانات، بتتعدل من هنا من غير كود =====
function matOf(key) {
  const list = state.settings.materials || {};
  return list[key] || null;
}

// أنواع شغل الخامة. الخامة اللي مالهاش أنواع بتورث أنواع الألوميتال لحد أول تعديل.
function systemsOf(key) {
  const m = matOf(key);
  if (!m) return state.settings.systems;
  return m.systems || state.settings.systems;
}

function ensureSystems(key) {
  const m = matOf(key);
  if (!m) return state.settings.systems;
  if (!m.systems) m.systems = JSON.parse(JSON.stringify(state.settings.systems));
  return m.systems;
}

const CALC_LABEL = { pieces: 'بالقطعة (خطي/فتحة)', sheets: 'بالمساحة (ألواح/م²)', lines: 'بنود' };

function viewTypes() {
  setHeader('أنواع الشغل', '#/settings');
  const mats = materialList(state.settings);
  const cur = state.typesMaterial || (mats[0] || {}).key || 'aluminium';
  state.typesMaterial = cur;
  const systems = systemsOf(cur);
  view().innerHTML = `
    <div class="card">
      <div class="field">
        <label>الخامة</label>
        <select id="matSel">
          ${mats.map((m) => `<option value="${esc(m.key)}" ${m.key === cur ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
        </select>
      </div>
      <p class="note">كل نوع شغل سجل بيانات: طريقة القياس، الخامة، الهالك، سعر المتر، بنود المستهلكات، المصنعية.</p>
    </div>
    ${Object.entries(systems).map(([k, d]) => `<a class="item" href="#/settings/type/${esc(cur)}/${esc(k)}" style="margin-bottom:6px">
      <div class="grow"><div class="name">${esc(d.name)}</div>
      <div class="sub">${esc(CALC_LABEL[d.calc || 'pieces'] || d.calc || '')}${d.material ? ' · ' + esc(d.material) : ''}${d.wastePct ? ' · هالك ' + d.wastePct + '٪' : ''} · ${d.pricePerM2 > 0 ? egp(d.pricePerM2) + '/م²' : ((state.settings.pricing || {}).salePerM2 > 0 ? 'سعر الورشة ' + egp(state.settings.pricing.salePerM2) + '/م²' : 'السعر مش متسجل')}</div></div>
      <div class="amt">›</div></a>`).join('') || '<div class="muted">مفيش أنواع</div>'}
    <a class="btn block" href="#/settings/type/${esc(cur)}/new" style="margin-top:10px">+ نوع شغل جديد</a>`;
  $('#matSel').onchange = (e) => { state.typesMaterial = e.target.value; route(); };
}

function viewTypeEdit(material, key) {
  const isNew = key === 'new';
  const systems = isNew ? ensureSystems(material) : systemsOf(material);
  const d = isNew
    ? { name: '', calc: 'pieces', pricePerM2: 0, wastePct: 0, billing: 'net', accessories: [], labour: {} }
    : systems[key];
  if (!d) { toast('نوع الشغل مش موجود'); location.hash = '#/settings/types'; return; }
  setHeader(isNew ? 'نوع شغل جديد' : d.name, '#/settings/types');
  const acc = state.settings.accessories || {};
  const accRows = (d.accessories || []).map((a, i) => `<div style="margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #eee" data-accrow="${i}">
    <div class="row">
      <div style="flex:1"><select data-acc="${i}" data-f="key">${Object.entries(acc).map(([k, v]) => `<option value="${esc(k)}" ${k === a.key ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></div>
      <button class="x" data-delacc="${i}" aria-label="مسح">✕</button>
    </div>
    <div class="row" style="margin-top:6px">
      <div style="flex:1"><input data-acc="${i}" data-f="qty" type="text" inputmode="decimal" value="${esc(a.perM2 || a.perPanel || a.perPerimeterM || a.qty || '')}" aria-label="الكمية" placeholder="الكمية"></div>
      <div style="flex:1"><select data-acc="${i}" data-f="mode">
        ${[['perPanel', 'لكل وحدة'], ['perM2', 'لكل م²'], ['perPerimeterM', 'لكل متر'], ['qty', 'كمية ثابتة']].map(([k, n]) => `<option value="${k}" ${(a[k] != null || (k === 'qty' && a.qty != null)) ? 'selected' : ''}>${n}</option>`).join('')}
      </select></div>
    </div>
  </div>`).join('');
  view().innerHTML = `
    <form id="tf">
      <div class="card">
        <div class="field"><label>اسم نوع الشغل</label><input name="name" value="${esc(d.name)}" required></div>
        <div class="field"><label>طريقة القياس</label>
          <select name="calc">${Object.entries(CALC_LABEL).map(([k, n]) => `<option value="${k}" ${(d.calc || 'pieces') === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
        </div>
        <div class="field"><label>الخامة (للألواح والمساحة)</label>
          <select name="material"><option value="">—</option>${Object.entries(state.settings.sheetMaterials || {}).map(([k, v]) => `<option value="${esc(k)}" ${k === d.material ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
        </div>
        <div class="field"><label>الهالك ٪</label><input name="wastePct" type="text" inputmode="decimal" value="${esc(d.wastePct || 0)}"></div>
        <div class="field"><label>سعر المتر المربع (فاضي = مش متسجل)</label><input name="pricePerM2" type="text" inputmode="decimal" value="${d.pricePerM2 > 0 ? esc(d.pricePerM2) : ''}"></div>
        <div class="field"><label>المقاس الأفقي/الميل (للتندة)</label>
          <select name="areaMode"><option value="">—</option><option value="flat" ${d.areaMode === 'flat' ? 'selected' : ''}>أفقي (الطول × البروز)</option><option value="slope" ${d.areaMode === 'slope' ? 'selected' : ''}>على الميل</option></select>
        </div>
        <div class="field"><label>زاوية الميل (درجة)</label><input name="slopeDeg" type="text" inputmode="decimal" value="${esc(d.slopeDeg || '')}"></div>
      </div>
      <div class="card">
        <h2>الضمان</h2>
        <div class="field"><label>مدة الضمان (شهر — فاضي = مش متسجل)</label><input name="warrantyMonths" type="text" inputmode="decimal" inputmode="numeric" value="${d.warrantyMonths != null ? esc(d.warrantyMonths) : ''}"></div>
        <div class="field"><label>اللي شامل (نص حر)</label><input name="warrantyCovered" value="${esc(d.warrantyCovered || '')}"></div>
        <div class="field"><label>اللي مستثنى (نص حر)</label><input name="warrantyExcluded" value="${esc(d.warrantyExcluded || '')}"></div>
      </div>
      <div class="card">
        <h2>المصنعية للمتر</h2>
        <div class="field"><label>مصنعية</label><input name="labF" type="text" inputmode="decimal" value="${d.labour && d.labour.fabricationPerM2 != null ? esc(d.labour.fabricationPerM2) : ''}"></div>
        <div class="field"><label>تركيب</label><input name="labI" type="text" inputmode="decimal" value="${d.labour && d.labour.installPerM2 != null ? esc(d.labour.installPerM2) : ''}"></div>
        <div class="field"><label>دهان</label><input name="labP" type="text" inputmode="decimal" value="${d.labour && d.labour.paintPerM2 != null ? esc(d.labour.paintPerM2) : ''}"></div>
      </div>
      <div class="card">
        <h2>بنود المستهلكات</h2>
        <div id="accBox">${accRows}</div>
        <button class="btn block" type="button" id="addAcc" style="margin-top:8px">+ بند</button>
        <p class="note">الكمية لكل وحدة أو لكل م² أو لكل متر محيط. أمر الشغل يقدر يعدّلها من غير ما الأصل يتغير.</p>
      </div>
      <button class="btn primary block" type="submit">حفظ</button>
    </form>`;
  const root = view();
  const accBox = $('#accBox', root);
  const readAcc = () => {
    const out = [];
    for (const row of accBox.querySelectorAll('[data-accrow]')) {
      const i = row.dataset.accrow;
      const key2 = row.querySelector(`[data-acc="${i}"][data-f="key"]`).value;
      const val = num(row.querySelector(`[data-acc="${i}"][data-f="qty"]`).value);
      const mode = row.querySelector(`[data-acc="${i}"][data-f="mode"]`).value;
      if (!key2 || !(val > 0)) continue;
      out.push({ key: key2, [mode]: val });
    }
    return out;
  };
  $('#addAcc', root).onclick = () => {
    const i = accBox.querySelectorAll('[data-accrow]').length;
    const first = Object.keys(acc)[0] || '';
    accBox.insertAdjacentHTML('beforeend', `<div style="margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #eee" data-accrow="${i}">
      <div class="row">
        <div style="flex:1"><select data-acc="${i}" data-f="key">${Object.entries(acc).map(([k, v]) => `<option value="${esc(k)}">${esc(v.name)}</option>`).join('')}</select></div>
        <button class="x" type="button" data-delacc="${i}" aria-label="مسح">✕</button>
      </div>
      <div class="row" style="margin-top:6px">
        <div style="flex:1"><input data-acc="${i}" data-f="qty" type="text" inputmode="decimal" value="1" aria-label="الكمية" placeholder="الكمية"></div>
        <div style="flex:1"><select data-acc="${i}" data-f="mode">${[['perPanel', 'لكل وحدة'], ['perM2', 'لكل م²'], ['perPerimeterM', 'لكل متر'], ['qty', 'كمية ثابتة']].map(([k, n]) => `<option value="${k}" ${k === 'perPanel' ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      </div>
    </div>`);
    void first;
  };
  accBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-delacc]');
    if (b) b.closest('[data-accrow]').remove();
  });
  $('#tf', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const name = String(f.get('name') || '').trim();
    if (!name) { toast('اسم نوع الشغل مطلوب'); return; }
    const target = ensureSystems(material);
    const id = isNew ? `t_${Date.now().toString(36)}` : key;
    const num = (v) => (v === '' || v == null ? null : Number(v));
    const labour = {
      fabricationPerM2: num(f.get('labF')),
      installPerM2: num(f.get('labI')),
      paintPerM2: num(f.get('labP'))
    };
    target[id] = {
      ...d, name,
      calc: f.get('calc') || 'pieces',
      material: f.get('material') || undefined,
      wastePct: num(f.get('wastePct')) || 0,
      pricePerM2: num(f.get('pricePerM2')) || 0,
      areaMode: f.get('areaMode') || undefined,
      slopeDeg: num(f.get('slopeDeg')),
      labour: Object.values(labour).every((v) => v == null) ? undefined : labour,
      warrantyMonths: f.get('warrantyMonths') === '' ? null : num(f.get('warrantyMonths')),
      warrantyCovered: String(f.get('warrantyCovered') || '').trim(),
      warrantyExcluded: String(f.get('warrantyExcluded') || '').trim(),
      accessories: readAcc()
    };
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast('تم حفظ نوع الشغل');
    location.hash = '#/settings/types';
  });
}

function viewMaterials() {
  setHeader('الخامات', '#/settings');
  const mats = materialList(state.settings);
  view().innerHTML = `
    <div class="card">
      <p class="note">الخامة بُعد في البرنامج: قطاعاتها، أنواع شغلها، وسعر مترها. الأمر بيتحسب بخامة واحدة.</p>
    </div>
    ${mats.map((m) => `<a class="item" href="#/settings/material/${esc(m.key)}" style="margin-bottom:6px">
      <div class="grow"><div class="name">${esc(m.name)}</div>
      <div class="sub">${m.profiles} قطاع · ${m.salePerM2 > 0 ? egp(m.salePerM2) + '/م²' : 'سعر المتر مش متسجل'}${m.estimated ? ' · تقديري' : ''}</div></div>
      <div class="amt">›</div></a>`).join('')}`;
}

function viewMaterialEdit(key) {
  const m = matOf(key);
  if (!m) { toast('الخامة مش موجودة'); location.hash = '#/settings/materials'; return; }
  setHeader(m.name || key, '#/settings/materials');
  const ps = m.profileSystems || {};
  const roleNames = { frame: 'قايم/حلق', sash: 'درفة', bead: 'كعب', threshold: 'عتبة' };
  const psCards = Object.entries(ps).map(([k, p], i) => `<div class="card" data-ps="${esc(k)}">
    <div class="field"><label>اسم القطاع</label><input data-psf="${esc(k)}" data-f="name" value="${esc(p.name || k)}"></div>
    <div class="field"><label>سعر الكيلو (فاضي = مش متسجل)</label><input data-psf="${esc(k)}" data-f="pricePerKg" type="text" inputmode="decimal" value="${p.pricePerKg != null ? esc(p.pricePerKg) : ''}"></div>
    ${Object.entries(p.weights || {}).map(([role, w]) => `<div class="field"><label>وزن ${esc(roleNames[role] || role)} كجم/م</label><input data-psw="${esc(k)}" data-role="${esc(role)}" type="text" inputmode="decimal" value="${esc(w)}"></div>`).join('')}
  </div>`).join('');
  view().innerHTML = `
    <form id="mf">
      <div class="card">
        <div class="field"><label>اسم الخامة</label><input name="name" value="${esc(m.name || key)}"></div>
        <div class="field"><label>سعر المتر للورشة (فاضي = مش متسجل)</label><input name="salePerM2" type="text" inputmode="decimal" value="${m.salePerM2 > 0 ? esc(m.salePerM2) : ''}"></div>
        <div class="field"><label>سعر الكيلو (فاضي = مش متسجل)</label><input name="pricePerKg" type="text" inputmode="decimal" value="${m.pricePerKg != null ? esc(m.pricePerKg) : ''}"></div>
        <div class="field"><label>أرقام تقديرية؟</label><select name="estimated"><option value="1" ${m.estimated ? 'selected' : ''}>تقديري</option><option value="0" ${!m.estimated ? 'selected' : ''}>مضبوط</option></select></div>
      </div>
      <div class="card">
        <h2>المصنعية الافتراضية للمتر</h2>
        <div class="field"><label>مصنعية</label><input name="labF" type="text" inputmode="decimal" value="${m.labour && m.labour.fabricationPerM2 != null ? esc(m.labour.fabricationPerM2) : ''}"></div>
        <div class="field"><label>تركيب</label><input name="labI" type="text" inputmode="decimal" value="${m.labour && m.labour.installPerM2 != null ? esc(m.labour.installPerM2) : ''}"></div>
        <div class="field"><label>دهان</label><input name="labP" type="text" inputmode="decimal" value="${m.labour && m.labour.paintPerM2 != null ? esc(m.labour.paintPerM2) : ''}"></div>
      </div>
      <h2 style="margin:14px 4px 6px">القطاعات</h2>
      ${psCards || '<div class="muted">مفيش قطاعات مسجلة للخامة دي</div>'}
      <a class="btn block" href="#/settings/types" style="margin-top:10px">أنواع شغل الخامة ›</a>
      <button class="btn primary block" type="submit" style="margin-top:10px">حفظ الخامة</button>
    </form>`;
  const root = view();
  $('#mf', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const num = (v) => (v === '' || v == null ? null : Number(v));
    m.name = String(f.get('name') || key).trim();
    m.salePerM2 = num(f.get('salePerM2')) || 0;
    m.pricePerKg = num(f.get('pricePerKg'));
    m.estimated = f.get('estimated') === '1';
    const labour = { fabricationPerM2: num(f.get('labF')), installPerM2: num(f.get('labI')), paintPerM2: num(f.get('labP')) };
    m.labour = Object.values(labour).every((v) => v == null) ? undefined : labour;
    for (const card of root.querySelectorAll('[data-ps]')) {
      const k = card.dataset.ps;
      const p = m.profileSystems[k];
      if (!p) continue;
      const nameIn = card.querySelector(`[data-psf="${k}"][data-f="name"]`);
      const kgIn = card.querySelector(`[data-psf="${k}"][data-f="pricePerKg"]`);
      if (nameIn) p.name = nameIn.value || k;
      if (kgIn) p.pricePerKg = kgIn.value === '' ? null : num(kgIn.value);
      for (const w of card.querySelectorAll(`[data-psw="${k}"]`)) {
        const role = w.dataset.role;
        if (w.value !== '') p.weights[role] = num(w.value);
      }
    }
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast('تم حفظ الخامة');
    location.hash = '#/settings/materials';
  });
}

// ===== المجسم 3D =====
// المجسم: الأمر كله في كانفس واحد — الوحدة مجمّعة (أضلاع ودرف فوق وتحت) مش بنود جنب بعض.
// الزووم والتحريك بدل ما الرسم يتقص لما المطبخ يبقى كبير.
function drawScenes(box, units, settings, opts = {}) {
  if (!box || !units || !units.length) return;
  box.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'scene-wrap';
  const cv = document.createElement('canvas');
  cv.className = 'scene';
  cv.style.touchAction = 'none';
  wrap.appendChild(cv);
  box.appendChild(wrap);
  let zoom = 1, panX = 0, panY = 0;
  const paint = () => {
    try {
      const made = drawOrder(cv, units, settings, { ...opts, zoom, panX, panY });
      if (!made) wrap.textContent = t('scene.unavailable');
    } catch (e) { wrap.textContent = 'المجسم مش متاح للمقاس ده'; }
  };
  paint();
  // أزرار الزووم
  const bar = document.createElement('div');
  bar.className = 'row no-print';
  bar.style.cssText = 'gap:6px;margin-top:6px;justify-content:center';
  const mk = (label, fn, aria) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.textContent = label; b.setAttribute('aria-label', aria || label);
    b.style.cssText = 'min-width:52px;height:40px';
    b.onclick = fn;
    bar.appendChild(b);
    return b;
  };
  mk('+', () => { zoom = Math.min(2.6, zoom * 1.2); paint(); }, t('scene.zoomIn'));
  mk('−', () => { zoom = Math.max(0.5, zoom / 1.2); paint(); }, t('scene.zoomOut'));
  mk('↺', () => { zoom = 1; panX = 0; panY = 0; paint(); }, t('scene.reset'));
  wrap.appendChild(bar);
  // سحب بالإصبع/الماوس للتحريك
  let dragging = false, lastX = 0, lastY = 0;
  cv.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    panX += e.clientX - lastX; panY += e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    paint();
  });
  const stop = () => { dragging = false; };
  cv.addEventListener('pointerup', stop);
  cv.addEventListener('pointercancel', stop);
}

function showFatal(e) {
  const err = e && e.reason ? e.reason : e;
  const msg = (err && (err.message || err)) + '' + (err && err.stack ? '\n' + String(err.stack).split('\n').slice(0, 4).join('\n') : '');
  console.error('fatal', e);
  const v = document.getElementById('view');
  if (v) v.innerHTML = `<div class="card"><b>حصل خطأ في التشغيل</b><div class="muted" style="margin-top:6px;direction:ltr;text-align:left">${esc(msg)}</div>
    <p class="muted">اقفل التطبيق وافتحه تاني. لو اتكرر، التحديث ممكن يكون ناقص.</p></div>`;
}
window.addEventListener('error', (e) => showFatal(e.error || e.message));
window.addEventListener('unhandledrejection', (e) => showFatal(e.reason));
boot().catch(showFatal);

// ===== الورشة: بوابة الصنايعية والحضور والمصاريف =====
// خانة رقم: الرسم بيتحدّث فورًا، لكن الأرقام بتستنى لما المستخدم يخلّص كتابة
// (٤٠٠ مللي بعد آخر حرف، أو خروج من الخانة، أو Enter). كده مايشوفش نتيجة لنص رقم.
function numberField(el, onValue, { onDraft } = {}) {
  if (!el) return;
  let timer = null;
  const commit = () => {
    if (timer) { clearTimeout(timer); timer = null; }
    const raw = String(el.value || '').trim();
    onValue(raw === '' ? '' : Number(raw));
  };
  el.addEventListener('input', () => {
    if (onDraft) onDraft(el.value);
    if (timer) clearTimeout(timer);
    timer = setTimeout(commit, 400);
  });
  el.addEventListener('blur', commit);
  el.addEventListener('change', commit);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } });
}

// شبكة الأيقونات في الرئيسية: كل زرار مربع بأيقونة واسم — زي شاشة البداية في برامج الورش
const HOME_TILES = [
  { href: '#/order/new', key: 'tile.newOrder', icon: 'plus' },
  { href: '#/unit', key: 'uent.title', icon: 'unit' },
  { href: '#/unit/templates', key: 'tpl.title', icon: 'blocks' },
  { href: '#/sheets', key: 'sheet.title', icon: 'sheet' },
  { href: '#/shutter', key: 'sh.title', icon: 'shutter' },
  { href: '#/shading', key: 'shd.title', icon: 'sheet' },
  { href: '#/angles', key: 'ang.title', icon: 'angle' },
  { href: '#/designs', key: 'tile.design', icon: 'cube' },
  { href: '#/customers', key: 'nav.customers', icon: 'users' }
];

const TILE_ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  unit: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 10v10"/>',
  blocks: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
  sheet: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14M15 5v14"/>',
  shutter: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 8h16M4 12h16M4 16h16"/>',
  angle: '<path d="M4 20L20 20M4 20L16 6"/><path d="M11 20a7 7 0 0 0-2-4"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 6a3 3 0 0 1 0 6M18 20a6 6 0 0 0-3-5.2"/>'
};

// كروت بصور: رسمة SVG + عنوان + سطر صغير — نفس فكرة شاشة المنافس بس برسمنا
function artCard(href, title, sub, art, cls = '') {
  return `<a class="artcard ${cls}" href="${esc(href)}">
    <span class="artbox">${HOME_ART[art] ? HOME_ART[art]() : ''}</span>
    <span class="arttext"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</span>
  </a>`;
}

function homeGrid() {
  return `
    <div class="sechead"><h2>${esc(t('home.secTools'))}</h2><span class="badge">${esc(t('home.offline'))}</span></div>
    <div class="artgrid small">
      ${artCard('#/angles', t('ang.title'), t('ang.subtitle'), 'angles')}
      ${artCard('#/unit', t('uent.title'), t('uent.add'), 'kitchen')}
      ${'' /* أمر جديد له زرار كبير فوق — مش كارت تاني */}
      ${artCard('#/shading', t('shd.awning'), t('shd.title'), 'awning')}
      ${artCard('#/shading', t('shd.pleat'), t('shd.liveNote'), 'pleat')}
      ${artCard('#/shutter', t('sh.title'), t('sh.report'), 'shutter')}
    </div>
    <div class="artgrid big">
      ${artCard('#/designs', t('tile.design'), t('home.d3sub'), 'cube', 'wide')}
      ${artCard('#/sheets', t('sheet.title'), t('home.sheetsSub'), 'sheets', 'wide')}
    </div>
    <a class="btn primary block" href="#/design-3d" style="margin-bottom:10px;text-align:center;font-size:16px">${esc(t('q3.title'))}</a>
    <a class="kingsbanner" href="#/kings">
      <span class="kbicon">${HOME_ART.angles()}</span>
      <span class="kbtext"><b>${esc(t('kg.title'))}</b><span>${esc(t('kg.banner'))}</span></span>
    </a>
    <div class="sechead"><h2>${esc(t('home.secServices'))}</h2></div>
    <div class="artgrid big">${artCard('#/store', t('store.title'), t('store.hint'), 'sheets', 'wide')}</div>
    <div class="artgrid small">
      ${artCard('#/customers', t('nav.customers'), '', 'door')}
      ${artCard('#/gallery', t('home.gallery'), '', 'shutter')}
      ${artCard('#/heights', t('ht.title'), t('ht.ceiling'), 'kitchen')}
      ${artCard('#/settings/kitchen', t('kitset.title'), t('kitset.type'), 'window')}
    </div>`;
}

function viewShop() {
  const month = todayISO().slice(0, 7);
  const wsum = workersSum();
  const rep = expensesOf(month);
  const todayRec = payrollDocs().attendance.filter((r) => r.date === todayISO()).length;
  setHeader('الورشة', null);
  // تحذير النسخة الاحتياطية لازم يبان على الشاشة اللي بيفتحها كل يوم — مش على شاشة جانبية
  const lastFile = (state.settings.backup || {}).lastFileAt || null;
  const stale = backupWarning(lastFile ? { at: lastFile } : null, { days: 7 });
  const hasWork = (state.orders || []).length + (state.customers || []).length + (state.invoices || []).length > 0;
  view().innerHTML = `${stale.show && hasWork ? `<a class="stalebar" href="#/settings">${esc(stale.text)} ${t('backup.tapSave')}</a>` : ''}
    ${homeGrid()}
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div><div class="name" style="font-weight:700">${esc(state.settings.workshop.name)}</div>
        <div class="muted">${state.workshops.length > 1 ? `${state.workshops.length} ورش` : 'الورشة الحالية'}</div></div>
        <a class="btn" href="#/workshops">الورش</a>
      </div>
    </div>
    <div class="list">
    <a class="item" href="#/payroll"><div class="grow"><div class="name">شهريات الصنايعية</div>
      <div class="sub">مستحق الشهر · سلف · مدفوع · صافي</div></div></a>
    <a class="item" href="#/workers"><div class="grow"><div class="name">الصنايعية</div>
      <div class="sub">${state.workers.length} صنايعي${moneyVisible() ? ` · ليهم ${egp(wsum.totalBalance)}` : ''}</div></div></a>
    <a class="item" href="#/attendance"><div class="grow"><div class="name">الحضور والغياب</div>
      <div class="sub">${todayRec ? `متسجل النهاردة: ${todayRec}` : 'لسه مفيش تسجيل النهاردة'}</div></div></a>
    <a class="item" href="#/maintenance"><div class="grow"><div class="name">الصيانة</div>
      <div class="sub">${(state.maintenance || []).filter((m) => m.status !== 'done').length} طلب مفتوح</div></div></a>
    <a class="item" href="#/expenses"><div class="grow"><div class="name">المصاريف والتقارير</div>
      <div class="sub">${moneyVisible() ? `مصاريف ${monthLabel(month)}: ${egp(rep.total)}` : 'المصاريف والتقارير'}</div></div></a>
    <a class="item" href="#/unit"><div class="grow"><div class="name">${esc(t('uent.title'))}</div>
      <div class="sub">${esc(t('uent.add'))} · ${esc(t('uent.door'))} · ${esc(t('uent.area'))}</div></div></a>
    <a class="item" href="#/shading"><div class="grow"><div class="name">${esc(t('shd.title'))}</div>
      <div class="sub">${esc(t('shd.pleat'))} · ${esc(t('shd.awning'))} · ${esc(t('shd.cutReport'))}</div></div></a>
    <a class="item" href="#/shutter"><div class="grow"><div class="name">${esc(t('sh.title'))}</div>
      <div class="sub">${esc(t('sh.report'))} · ${esc(t('sh.slats'))}</div></div></a>
    <a class="item" href="#/angles"><div class="grow"><div class="name">${esc(t('ang.title'))}</div>
      <div class="sub">${esc(t('ang.subtitle'))}</div></div></a>
    <a class="item" href="#/unit/templates"><div class="grow"><div class="name">${esc(t('tpl.title'))}</div>
      <div class="sub">${esc(t('tpl.hint')).slice(0, 60)}…</div></div></a>
    <a class="item" href="#/sheets"><div class="grow"><div class="name">${esc(t('sheet.title'))}</div>
      <div class="sub">${esc(t('sheet.hint')).slice(0, 60)}…</div></div></a>
    <a class="item" href="#/reports"><div class="grow"><div class="name">التقارير</div>
      <div class="sub">مبيعات وأرباح بفترة · ضريبة · مخزون دوري</div></div></a>
    <a class="item" href="#/treasury"><div class="grow"><div class="name">الخزنة والبنك</div>
      <div class="sub">أرصدة وحركة · تحويل وتسوية</div></div></a>
    <a class="item" href="#/purchases"><div class="grow"><div class="name">فواتير الشراء</div>
      <div class="sub">${(state.purchases || []).length} فاتورة · بتدخل المخزون وبتتحسب على المورد</div></div></a>
    <a class="item" href="#/glass"><div class="grow"><div class="name">طلب الزجاج</div>
      <div class="sub">تجميع زجاج كل الأوامر المفتوحة في طلب واحد</div></div></a>
    <a class="item" href="#/reps"><div class="grow"><div class="name">المندوبين والعمولات</div>
      <div class="sub">${(repsOf(state.settings) || []).length} مندوب · عمولة على المحصّل</div></div></a>
    <a class="item" href="#/remakes"><div class="grow"><div class="name">الريميك</div>
      <div class="sub">${(state.remakes || []).length} مستند · قطعة تالفة بتتعاد وتتحسب على أمرها</div></div></a>
    <a class="item" href="#/bench"><div class="grow"><div class="name">البنش</div>
      <div class="sub">امسح الباركود وسجّل المرحلة</div></div></a>
    <a class="item" href="#/waste"><div class="grow"><div class="name">تقرير الهالك</div>
      <div class="sub">كام راح هالك وفين · بالقطاع واللون والأمر</div></div></a>
    <a class="item" href="#/arcs"><div class="grow"><div class="name">الأقواس والدورانات</div>
      <div class="sub">طول القوس · زوايا القص · هدر الدرفلة · زجاج منحني</div></div></a>
    <a class="item" href="#/dashboard"><div class="grow"><div class="name">لوحة القيادة</div>
      <div class="sub">الإنتاج والمتأخر والفلوس والمخزون في شاشة</div></div></a>
    <a class="item" href="#/production"><div class="grow"><div class="name">الإنتاج والجدولة</div>
      <div class="sub">وعد العميل · مراحل · بنشات · مين هيتأخر</div></div></a>
    <a class="item" href="#/painting"><div class="grow"><div class="name">الدهان</div>
      <div class="sub">${(state.paintings || []).filter((b) => !(b.done)).length} دفعة · مرسل ورجوع وتكلفة</div></div></a>
    <a class="item" href="#/installs"><div class="grow"><div class="name">التسليم والتركيب</div>
      <div class="sub">مراحل الأوامر · جدول التركيب · حمل كل فريق</div></div></a>
    <a class="item" href="#/help"><div class="grow"><div class="name">المساعدة</div>
      <div class="sub">شرح كل شاشة · فيديوهات اختيارية</div></div></a>
    <a class="item" href="#/export"><div class="grow"><div class="name">تصدير Excel</div>
      <div class="sub">كل تقرير في ملف CSV بيفتح في Excel</div></div></a>
    <a class="item" href="#/aging"><div class="grow"><div class="name">أعمار الديون</div>
      <div class="sub">فلوسك عند العملاء بقالها قد إيه · دفعات مش مربوطة</div></div></a>
    <a class="item" href="#/colors"><div class="grow"><div class="name">الألوان والتشطيبات</div>
      <div class="sub">سعر ومخزون لكل لون جوه كل قطاع</div></div></a>
    <a class="item" href="#/requests"><div class="grow"><div class="name">طلبيات المشتريات</div>
      <div class="sub">${(state.purchaseRequests || []).length} طلبية · استلام الوارد بيدخل المخزون</div></div></a>
    <a class="item" href="#/reservations"><div class="grow"><div class="name">المتاح والمحجوز</div>
      <div class="sub">توزيع المخزون على الأوامر · مين جاهز ومين ناقص</div></div></a>
    <a class="item" href="#/stock"><div class="grow"><div class="name">المخزون والمشتريات</div>
      <div class="sub">${(state.deliveries || []).length} توريد · ${(state.offcuts || []).filter((o) => !o.usedBy).length} باقة قص · أمر شراء</div></div></a>
    <a class="item" href="#/gallery"><div class="grow"><div class="name">معرض الأعمال</div>
      <div class="sub">${(state.gallery || []).length} صورة · شغلك اللي بتوريه للعميل الجديد</div></div></a>
    <a class="item" href="#/accessories"><div class="grow"><div class="name">الإكسسوارات والزجاج</div>
      <div class="sub">${catalogOf(state.settings).length} صنف · كود وصورة وسعر ومخزون</div></div></a>
    <a class="item" href="#/prices"><div class="grow"><div class="name">مقارنة أسعار الموردين</div>
      <div class="sub">الأرخص لكل قطاع والفرق بالنسبة</div></div></a>
    <a class="item" href="#/suppliers"><div class="grow"><div class="name">الموردين</div>
      <div class="sub">${(state.suppliers || []).length} مورد · أرصدة وكشوف</div></div></a>
    <a class="item" href="#/settings/kitchen"><div class="grow"><div class="name">${esc(t('kitset.title'))}</div>
      <div class="sub">${esc(t('kitset.type'))} · ${esc(t('kitset.doorTrim'))}</div></div></a>
    <a class="item" href="#/subscribe"><div class="grow"><div class="name">${esc(t('pro.current'))}</div>
      <div class="sub">${licenseState(state.settings).pro ? esc(t('pro.paid')) : esc(t('pro.free'))} · ${esc(t('pro.activateShort'))}</div></div></a>
    <a class="item" href="#/settings/users"><div class="grow"><div class="name">المستخدمين والصلاحيات</div>
      <div class="sub">${lockEnabled(state.settings) ? `قفل مفعّل · ${esc(roleName(session.role))}` : 'قفل الشاشة وأدوار الشغل'}</div></div></a>
    <a class="item" href="#/settings"><div class="grow"><div class="name">الإعدادات</div>
      <div class="sub">سعر المتر، الهامش، بيانات الورشة</div></div></a>
  </div>`;
}

// ===== الصنايعية =====
function viewWorkers() {
  const sum = workersSum();
  setHeader('الصنايعية', '#/shop');
  view().innerHTML = `
    <div class="card"><a class="btn primary block" href="#/worker/new">+ صنايعي جديد</a></div>
    <div class="list">
      ${state.workers.length ? sum.workers.map((r) => `<a class="item" href="#/worker/${esc(r.worker.id)}">
        <div class="grow"><div class="name">${esc(r.worker.name)}</div>
          <div class="sub">${esc((state.settings.wageTypes.find((t) => t.key === r.worker.wageType) || {}).name || '')}${moneyVisible() ? ` · ${esc(r.worker.rate)}${r.worker.wageType === 'percent' ? '٪' : ' ' + moneyCurrency().ar}` : ''}</div></div>
        ${moneyVisible() ? `<div class="amt" style="color:${r.balance > 0 ? 'var(--accent)' : 'var(--ok)'}">${egp(r.balance)}</div>` : ''}</a>`).join('')
        : '<div class="empty">مفيش صنايعية لسه.</div>'}
    </div>
    ${state.workers.length && moneyVisible() ? `<div class="card" style="margin-top:12px"><div class="sum"><span>إجمالي المستحق</span><b>${egp(sum.totalDue)}</b></div>
      <div class="sum"><span>إجمالي اللي خدوه</span><span>${egp(sum.totalPaid)}</span></div>
      <div class="sum"><span>الباقي ليهم</span><b>${egp(sum.totalBalance)}</b></div></div>` : ''}`;
}

function viewWorkerNew() {
  setHeader('صنايعي جديد', '#/workers');
  view().innerHTML = `<form class="card" id="f">
    <div class="field"><label>الاسم *</label><input name="name" required></div>
    <div class="field"><label>التليفون</label><input name="phone" inputmode="tel"></div>
    <div class="field"><label>نوع الأجر</label><select name="wageType">
      ${state.settings.wageTypes.map((t) => `<option value="${esc(t.key)}">${esc(t.name)}</option>`).join('')}
    </select></div>
    <div class="field"><label>القيمة (جنيه في اليوم / للقطعة / للمتر / ٪)</label><input name="rate" type="text" inputmode="decimal" required></div>
    <button class="btn primary block" type="submit">حفظ</button></form>`;
  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const w = { id: uid('w'), name: String(f.get('name')).trim(), phone: String(f.get('phone') || '').trim(),
      wageType: f.get('wageType'), rate: num(f.get('rate')) || 0, active: true, workshopId: wid() };
    if (!w.name) { toast('الاسم مطلوب'); return; }
    await db.put('workers', w);
    state.workers.push(w);
    toast('تم');
    permitLeaving(); // اتحفظ: مفيش كلام ضايع، ما نسألش المستخدم تاني
    location.hash = `#/worker/${w.id}`;
  });
}

function viewWorker(id) {
  const w = state.workers.find((x) => x.id === id);
  if (!w) { location.hash = '#/workers'; return; }
  const st = workerStatement(w, state.wages);
  setHeader(w.name, '#/workers');
  const typeName = (state.settings.wageTypes.find((t) => t.key === w.wageType) || {}).name || '';
  view().innerHTML = `
    <div class="card">
      <div class="muted">${esc(typeName)} · ${esc(w.rate)}${w.wageType === 'percent' ? '٪' : ' ' + moneyCurrency().ar} ${esc(w.phone || '')}</div>
      <div class="sum" style="margin-top:10px"><span>مستحق</span><span>${egp(st.due)}</span></div>
      <div class="sum"><span>دفعات</span><span>${egp(st.paid)}</span></div>
      <div class="sum"><span>سلف</span><span>${egp(st.advances)}</span></div>
      <div class="sum" style="font-size:18px;font-weight:700"><span>الرصيد</span><span style="color:${st.balance > 0 ? 'var(--accent)' : 'var(--ok)'}">${egp(st.balance)}</span></div>
    </div>
    <div class="card">
      <h2>الأجر والساعات</h2>
      <div class="row">
        <div style="flex:1"><label>سعر اليومية (ج)</label><input id="wRate" type="text" inputmode="decimal" value="${Number(w.rate) > 0 ? esc(w.rate) : ''}"></div>
        <div style="flex:1"><label>ساعات العمل القياسية</label><input id="wStd" type="text" inputmode="decimal" value="${esc(stdHoursOf(w, state.settings))}"></div>
      </div>
      <button class="btn block" id="wSave" style="margin-top:8px">حفظ</button>
      ${!(Number(w.rate) > 0) ? '<p class="note">اليومية مش متسجلة — الأجر مش هيتحسب لحد ما تسجلها.</p>' : ''}
    </div>
    ${(() => {
      const pay = attendancePay(w, state.attendance, state.settings, state.day.slice(0, 7));
      if (!pay.applies || !(pay.dayLines || []).length) return '';
      return `<div class="card">
        <h2>أيام الشهر (${esc(state.day.slice(0, 7))})</h2>
        ${pay.dayLines.map((d) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)">
          <span>${esc(arDate(d.date))}<br><span class="muted">${esc(d.reason)}</span></span>
          <b>${egp(d.pay)}</b></div>`).join('')}
        <div class="sum" style="margin-top:8px"><span>إجمالي الشهر</span><b>${egp(pay.amount)}</b></div>
      </div>`;
    })()}
    <div class="row" style="margin-bottom:10px">
      <button class="btn" data-add="payment">دفعة</button>
      <button class="btn" data-add="advance">سلفة</button>
      <button class="btn" data-add="due">استحقاق</button>
    </div>
    <div class="card">
      <h2>كشف الحساب</h2>
      ${st.lines.length ? st.lines.map((l) => `<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)">
        <span>${esc(arDate(l.date))} · ${l.label}<br><span class="muted">${esc(l.note || '')}</span></span>
        <b>${egp(l.delta)}</b></div>`).join('')
        : '<div class="muted">مفيش حركة لسه</div>'}
    </div>
    <button class="btn block" id="printSt">طباعة كشف الحساب</button>`;
  view().querySelectorAll('[data-add]').forEach((b) => {
    b.onclick = () => {
      const kind = b.dataset.add;
      const label = kind === 'due' ? 'استحقاق' : kind === 'advance' ? 'سلفة' : 'دفعة';
      amountSheet({
        title: `${label} — ${w.name}`,
        amountLabel: `مبلغ ${label} (ج)`,
        notePlaceholder: 'سبب أو ملاحظة',
        onSave: async ({ amount, date, note }) => {
          const entry = { id: uid('wg'), workerId: w.id, workerName: w.name, date, kind, amount, note, workshopId: wid() };
          await db.put('wages', entry);
          state.wages.push(entry);
          toast('اتسجلت ' + label);
          viewWorker(w.id);
        }
      });
    };
  });
  $('#wSave').onclick = async () => {
    const rate = num($('#wRate').value);
    const std = num($('#wStd').value);
    w.rate = rate > 0 ? rate : 0;
    w.stdHours = std > 0 ? std : null;
    await db.put('workers', w);
    toast('اتحفظ');
    viewWorker(w.id);
  };
  $('#printSt').onclick = () => window.print();
}

// ===== الحضور =====
function viewAttendance() {
  const month = state.day.slice(0, 7);
  const sheet = daySheet(state.attendance, state.workers, state.day);
  const rep = monthAttendance(state.attendance, state.workers, state.settings, month);
  setHeader('الحضور والغياب', '#/shop');
  view().innerHTML = `
    <div class="card">
      <div class="row">
        <div><label>اليوم</label>${dmyField('day', esc(state.day), { target: '#day' })}<input id="day" type="hidden" value="${esc(state.day)}"></div>
        <div style="flex:0 0 auto;display:flex;align-items:flex-end"><button class="btn" id="allPresent">الكل حاضر</button></div>
      </div>
    </div>
    <div class="card">
      <h2>تسجيل ${esc(state.day)}</h2>
      ${sheet.rows.length ? sheet.rows.map((r) => `<div class="row" style="align-items:center;margin-bottom:8px">
        <div style="flex:1.2"><b>${esc(r.name)}</b></div>
        <div style="flex:1.4"><select data-att="${esc(r.workerId)}">
          <option value="">—</option>
          ${state.settings.attendanceStatuses.map((s) => `<option value="${esc(s.key)}" ${r.status === s.key ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
        </select></div>
        <div style="flex:0 0 86px"><label class="sr">ساعات</label><input data-hours="${esc(r.workerId)}" type="text" inputmode="decimal" placeholder="${esc(String(stdHoursOf(state.workers.find((x) => x.id === r.workerId), state.settings)))}" value="${r.hours == null ? '' : r.hours}"></div>
      </div>`).join('') : '<div class="muted">مفيش صنايعية — زوّدهم من «الصنايعية» الأول.</div>'}
      ${sheet.rows.length ? '<button class="btn primary block" id="saveAtt" style="margin-top:8px">حفظ اليوم</button>' : ''}
    </div>
    <div class="card">
      <h2>مستحقات ${esc(monthLabel(month))}</h2>
      ${rep.rows.filter((r) => r.applies).map((r) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)">
        <span>${esc(r.name)}<br><span class="muted">حاضر ${r.days.present} · نص ${r.days.half} · غايب ${r.days.absent} · أجازة ${r.days.leave}${r.overtimeHours ? ` · إضافي ${r.overtimeHours} س` : ''}</span></span>
        <b>${egp(r.amount)}</b></div>`).join('') || '<div class="muted">مفيش تسجيل في الشهر ده</div>'}
      ${rep.warnings.length ? `<p class="note">${rep.warnings.map(esc).join(' · ')}</p>` : ''}
      ${state.workers.filter((w) => !(Number(w.rate) > 0)).length
        ? `<p class="note">ناقص: ${state.workers.filter((w) => !(Number(w.rate) > 0)).map((w) => esc(w.name)).join(' · ')} — اليومية مش متسجلة</p>` : ''}
      ${rep.rows.some((r) => r.applies) ? `<button class="btn block" id="genWages" style="margin-top:10px">توليد المستحقات في حساب الصنايعية</button>` : ''}
    </div>`;

  $('#day').onchange = (e) => { state.day = e.target.value || todayISO(); viewAttendance(); };
  const all = $('#allPresent');
  if (all) all.onclick = () => {
    view().querySelectorAll('[data-att]').forEach((s) => { s.value = 'present'; });
  };
  const save = $('#saveAtt');
  if (save) save.onclick = async () => {
    const marks = [];
    view().querySelectorAll('[data-att]').forEach((s) => {
      if (!s.value) return;
      const hoursEl = view().querySelector(`[data-hours="${s.dataset.att}"]`);
      marks.push({ workerId: s.dataset.att, status: s.value, hours: hoursEl && hoursEl.value ? num(hoursEl.value) : null });
    });
    if (!marks.length) { toast('اختار حالة لصنايعي واحد على الأقل'); return; }
    const next = markDay(state.attendance, state.day, marks);
    for (const m of marks) {
      const rec = next.find((r) => r.date === state.day && r.workerId === m.workerId);
      rec.id = `${wid()}-${state.day}-${m.workerId}`;
      rec.workshopId = wid();
      await db.put('attendance', rec);
    }
    state.attendance = next;
    toast('تم تسجيل اليوم'); viewAttendance();
  };
  const gen = $('#genWages');
  if (gen) gen.onclick = async () => {
    const entries = attendanceToWageEntries(state.attendance, state.workers, state.settings, month);
    if (!entries.length) { toast('مفيش مستحقات تتحسب'); return; }
    // التوليد بيستبدل كل حركات الشهر لكل صنايعي ظاهر — الـid فيه عدّاد تسلسل بيتغيّر
    // لو ترتيب المجموعات اتغيّر، فالحركة القديمة كانت بتفضل والفلوس تتضاعف (٦٠٠ → ١,٥٠٠).
    const monthPrefix = `wage-`;
    const touched = new Set(entries.map((e) => e.workerId));
    const isMine = (w) => {
      if (!w || !w.id || !String(w.id).startsWith(monthPrefix)) return false;
      if (!touched.has(w.workerId)) return false;
      const m = String(w.id).slice(monthPrefix.length);
      return m.startsWith(`${w.workerId}-${month}-`);
    };
    const stale = (state.wages || []).filter(isMine);
    for (const w of stale) { try { await db.del('wages', w.id); } catch (e) { void e; } }
    for (const e of entries) { e.workshopId = wid(); await db.put('wages', e); }
    state.wages = [...(state.wages || []).filter((w) => !isMine(w) && !entries.some((e) => e.id === w.id)), ...entries];
    toast(`اتولد ${entries.length} استحقاق`);
    viewAttendance();
  };
}

// ===== المصاريف والتقارير =====
function workshopMonthProfit(month) {
  // ربح الشهر — أساس واحد: تاريخ الفاتورة (زي التقارير).
  // قبل كده كان بياخد أوامر الشغل بتاريخ الأمر، والتقارير بتاخد الفواتير بتاريخ الفاتورة،
  // فأمر اتفرّط في نوفمبر وفاتورته في ديسمبر كان يطلع ٠ في اللوحة و١٥٬٧٠٠ في التقارير.
  const docs = billingDocs();
  const invs = (docs.invoices || []).filter((i) => String(i.date || '').slice(0, 7) === month);
  const rows = invs.map((i) => {
    const o = (state.orders || []).find((x) => x.id === i.orderId) || {};
    const rets = (docs.returns || []).filter((r) => r && r.kind === 'sale' && r.invoiceId === i.id)
      .reduce((a, r) => a + (Number(r.amount) || 0), 0);
    return {
      name: (i.customer && i.customer.name) || (o.customer && o.customer.name) || '',
      date: i.date,
      sale: Math.round(((Number(i.total) || 0) - rets) * 100) / 100,
      directCost: Number(o.costTotal) || 0,
      m2: Number(o.areaM2) || 0
    };
  });
  return monthlyProfit({
    orders: rows, expenses: payrollDocs().expenses, wageEntries: payrollDocs().wages, month
  });
}
function viewExpenses() {
  const month = (state.expMonth || todayISO().slice(0, 7));
  state.expMonth = month;
  const rep = expensesOf(month);
  const oh = overheadOf(month);
  const profit = workshopMonthProfit(month);
  // المصاريف المتكررة: بتقترح لشهرها، ومابتتحسبش لوحدها — الورشة تدوس تسجيل
  const recurringDues = prefillRecurring(state.expenses || [], month).filter((r) => !(state.expenses || []).some(
    (e) => e.recurring && String(e.date || '').slice(0, 7) === month && (e.typeKey || e.typeName) === (r.typeKey || r.typeName)
  ));
  setHeader('المصاريف والتقارير', '#/shop');
  view().innerHTML = `
    <div class="card">
      <div class="field"><label>الشهر</label>${monthField('month', month, { target: '#month' })}<input type="hidden" id="month" value="${esc(month)}"></div>
    </div>
    <div class="card">
      <h2>تسجيل مصروف</h2>
      <div class="row">
        <div><label>التاريخ</label>${dmyField('exDate', esc(todayISO()), { target: '#exDate' })}<input id="exDate" type="hidden" value="${esc(todayISO())}"></div>
        <div><label>المبلغ</label><input type="text" inputmode="decimal" id="exAmount"></div>
      </div>
      <div class="field" style="margin-top:8px"><label>النوع</label><select id="exType">
        ${state.settings.expenseTypes.map((t) => `<option value="${esc(t.key)}">${esc(t.name)}</option>`).join('')}
      </select></div>
      <div class="field"><label>ملاحظة</label><input id="exNote"></div>
      <label style="display:flex;align-items:center;gap:8px;font-size:14px;color:var(--ink)"><input type="checkbox" id="exRec" style="width:auto;min-height:auto"> متكرر كل شهر</label>
      <button class="btn primary block" id="addEx" style="margin-top:10px">إضافة المصروف</button>
    </div>
    ${recurringDues.length ? `<div class="card">
      <h2>${esc(t('exp.recurringTitle'))}</h2>
      <p class="muted">${esc(t('exp.recurringNote'))}</p>
      ${recurringDues.map((r) => `<div class="sum"><span>${esc(r.typeName || r.typeKey)}${r.note ? ' · ' + esc(r.note) : ''}</span><span>${egp(r.amount)}</span></div>`).join('')}
      <button class="btn block" id="addRec" style="margin-top:8px">${esc(t('exp.recurringAdd'))}</button>
    </div>` : ''}
    <div class="card">
      <h2>مصاريف ${esc(monthLabel(month))}</h2>
      ${rep.byType.length ? rep.byType.map((t) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)">
        <span>${esc(t.name)} <span class="muted">(${t.count})</span></span><b>${egp(t.amount)}</b></div>`).join('') : '<div class="muted">مفيش مصاريف مسجلة</div>'}
      <div class="sum" style="margin-top:8px;font-weight:700"><span>إجمالي المصاريف</span><span>${egp(oh.expenses)}</span></div>
      <div class="sum"><span>أجور من غير أمر شغل</span><span>${egp(oh.wages)}</span></div>
      <div class="sum" style="font-weight:700"><span>مصاريف الورشة</span><span>${egp(oh.total)}</span></div>
    </div>
    <div class="card">
      <h2>ربح ${esc(monthLabel(month))}</h2>
      <div class="sum"><span>الإيراد</span><span>${egp(profit.revenue)}</span></div>
      <div class="sum"><span>− تكلفة مباشرة</span><span>${egp(profit.directCost)}</span></div>
      <div class="sum"><span>= ربح قبل المصاريف</span><b>${egp(profit.grossProfit)}</b></div>
      <div class="sum"><span>− مصاريف الورشة</span><span>${egp(profit.overhead.total)}</span></div>
      <div class="sum" style="font-size:18px;font-weight:700"><span>صافي الربح <span class="muted" style="font-size:11px;font-weight:400">(${esc(t('profit.basisInvoice'))})</span></span><span style="color:${profit.netProfit >= 0 ? 'var(--ok)' : 'var(--accent)'}">${egp(profit.netProfit)}</span></div>
      <p class="muted">${profit.m2 ? `${profit.m2} م² · على المتر: ${egp(profit.perM2.revenue)} بيع − ${egp(profit.perM2.directCost)} تكلفة − ${egp(profit.perM2.overhead)} مصاريف (استرشادي)` : 'مفيش شغل في الشهر ده'}</p>
      ${profit.warnings.length ? `<p class="note">${profit.warnings.map(esc).join(' · ')}</p>` : ''}
    </div>`;
  $('#month').onchange = (e) => { state.expMonth = e.target.value || month; viewExpenses(); };
  const addRec = $('#addRec');
  if (addRec) addRec.onclick = async () => {
    for (const r of recurringDues) {
      const rec = {
        ...addExpense(payrollDocs().expenses, {
          date: r.date, typeKey: r.typeKey, typeName: r.typeName, amount: r.amount, note: r.note,
          recurring: true, id: uid('exp'), workshopId: wid(), method: 'cash', accountId: accountForMethod(state.settings, 'cash')
        }).slice(-1)[0]
      };
      rec.currency = rec.currency || moneyCurrency().code;
      rec.currency = rec.currency || moneyCurrency().code;
    await db.put('expenses', rec);
      state.expenses.push(rec);
    }
    toast(t('exp.recurringSaved', { n: arDigits(recurringDues.length) }));
    viewExpenses();
  };
  $('#addEx').onclick = async () => {
    const amount = num($('#exAmount').value);
    if (!(amount > 0)) { toast('اكتب المبلغ'); return; }
    const type = state.settings.expenseTypes.find((t) => t.key === $('#exType').value) || { key: 'other', name: 'أخرى' };
    const list = addExpense(payrollDocs().expenses, {
      date: $('#exDate').value || todayISO(), typeKey: type.key, typeName: type.name,
      amount, note: $('#exNote').value, recurring: $('#exRec').checked, id: uid('exp'), workshopId: wid(),
      // المصروف افتراضيًا نقدي من الخزنة (الطريقة بالكود عشان نص الشاشة ما يزيدش)
      method: 'cash', accountId: accountForMethod(state.settings, 'cash')
    });
    const rec = list[list.length - 1];
    rec.currency = rec.currency || moneyCurrency().code;
    await db.put('expenses', rec);
    state.expenses.push(rec);
    toast('تم'); viewExpenses();
  };
}

// ===== الورش =====
function viewWorkshops() {
  setHeader('الورش', '#/shop');
  const cur = state.workshops.find((w) => w.id === wid());
  view().innerHTML = `
    <div class="list">
      ${state.workshops.map((w) => `<div class="item" style="flex-wrap:wrap">
        <div class="grow"><div class="name">${esc(w.settings.workshop.name || w.name)}${w.id === wid() ? ' <span class="badge">الحالية</span>' : ''}</div>
          <div class="sub">${esc(w.settings.workshop.phone || 'من غير تليفون')}${w.address ? ' · ' + esc(w.address) : ''}</div></div>
        ${w.id === wid() ? '' : `<button class="btn" data-sw="${esc(w.id)}">تحويل</button>`}
      </div>`).join('')}
    </div>
    <div class="card" style="margin-top:12px">
      <h2>بيانات الورشة الحالية</h2>
      <form id="wf">
        <div class="field"><label>الاسم</label><input name="name" value="${esc(cur.settings.workshop.name || '')}"></div>
        <div class="field"><label>التليفون</label><input name="phone" inputmode="tel" value="${esc(cur.settings.workshop.phone || '')}"></div>
        <div class="field"><label>العنوان</label><input name="address" value="${esc(cur.address || '')}"></div>
        <div class="field"><label>المسؤول</label><input name="manager" value="${esc(cur.manager || '')}"></div>
        <div class="row">
          <div><label>الرقم الضريبي</label><input name="taxId" value="${esc(cur.taxId || '')}"></div>
          <div><label>السجل التجاري</label><input name="crn" value="${esc(cur.crn || '')}"></div>
        </div>
        <button class="btn primary block" type="submit" style="margin-top:10px">حفظ بيانات الورشة</button>
      </form>
    </div>
    ${hasPro(state.settings, 'branches') ? '' : proGate('branches', { hint: t('pro.hint.branches') })}
    <div class="card" ${hasPro(state.settings, 'branches') ? '' : 'hidden'}>
      <h2>ورشة جديدة</h2>
      <form id="nf">
        <div class="field"><label>الاسم</label><input name="name" required></div>
        <div class="field"><label>التليفون</label><input name="phone" inputmode="tel"></div>
        <div class="field"><label>العنوان</label><input name="address"></div>
        <div class="row">
          <div><label>المسؤول</label><input name="manager"></div>
          <div><label>الرقم الضريبي</label><input name="taxId"></div>
        </div>
        <p class="muted">الورشة الجديدة بتبدأ بإعداداتها لوحدها (سعر متر وهامش فاضيين) — كل ورشة بياناتها منفصلة.</p>
        <button class="btn block" type="submit">إضافة الورشة</button>
      </form>
    </div>`;

  view().querySelectorAll('[data-sw]').forEach((b) => {
    b.onclick = () => switchWorkshop(b.dataset.sw);
  });
  $('#wf').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const w = state.workshops.find((x) => x.id === wid());
    w.settings.workshop.name = String(f.get('name') || 'الورشة');
    w.settings.workshop.phone = String(f.get('phone') || '');
    w.name = w.settings.workshop.name;
    w.address = String(f.get('address') || '');
    w.manager = String(f.get('manager') || '');
    w.taxId = String(f.get('taxId') || '');
    w.crn = String(f.get('crn') || '');
    await saveWorkshop();
    await db.saveSettings(w.settings);
    toast('تم حفظ بيانات الورشة');
    viewWorkshops();
  });
  $('#nf').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const name = String(f.get('name') || '').trim();
    if (!name) { toast('اسم الورشة مطلوب'); return; }
    const settings = cloneSettings(DEFAULT_SETTINGS);
    settings.workshop = { name, phone: String(f.get('phone') || '') };
    const w = {
      id: uid('ws'), name, phone: settings.workshop.phone,
      address: String(f.get('address') || ''), manager: String(f.get('manager') || ''),
      taxId: String(f.get('taxId') || ''), crn: '', createdAt: new Date().toISOString(), settings
    };
    await db.put('workshops', w);
    state.workshops.push(w);
    toast('اتضافت — بتحوّل عليها دلوقتي');
    permitLeaving();await switchWorkshop(w.id);
  });
}

// ===== الصيانة =====
function viewMaintenance() {
  setHeader('الصيانة', '#/shop');
  const list = [...(state.maintenance || [])].sort((a, b) => String(b.visitDate || '').localeCompare(String(a.visitDate || '')));
  view().innerHTML = `
    <div class="card">
      <a class="btn primary block" href="#/maintenance/new">+ طلب صيانة</a>
    </div>
    <div class="list">
      ${list.length ? list.map((m) => {
        const tot = maintenanceTotals(m);
        return `<a class="item" href="#/maintenance/${esc(m.id)}">
          <div class="grow"><div class="name">${esc(m.customer.name || '—')}</div>
            <div class="sub">${esc(m.visitDate || '')} · ${esc(m.fault || '')} · ${maintenanceStatusName(m.status)}</div></div>
          <div class="amt">${egp(tot.total)}</div></a>`;
      }).join('') : '<div class="empty">مفيش طلبات صيانة.</div>'}
    </div>`;
}

function viewMaintenanceNew() { /* مسار مختصر: بيستخدم نفس شاشة التفاصيل بطلب جديد */
  if (!state.maintDraft) {
    state.maintDraft = { id: uid('mt'), customerId: state.customers[0] ? state.customers[0].id : null,
      customer: state.customers[0] ? { ...state.customers[0] } : { name: '' },
      address: (state.customers[0] && state.customers[0].address) || '', fault: '',
      visitDate: todayISO(), workerId: state.workers[0] ? state.workers[0].id : null,
      status: 'open', labor: '', parts: [], visits: [], notes: '' };
  }
  return state.maintDraft;
}

function viewMaintenanceItem(id) {
  const isNew = id === 'new';
  const m = isNew ? viewMaintenanceNew() : (state.maintenance || []).find((x) => x.id === id);
  if (!m) { location.hash = '#/maintenance'; return; }
  const tot = maintenanceTotals(m);
  setHeader(isNew ? 'طلب صيانة' : 'صيانة', '#/maintenance');
  view().innerHTML = `
    <div class="card">
      <div class="field"><label>العميل</label>
        <select data-m="customerId">${state.customers.map((c) => `<option value="${esc(c.id)}" ${c.id === m.customerId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
      <div class="field"><label>العنوان</label><input data-m="address" value="${esc(m.address || '')}"></div>
      <div class="field"><label>وصف العيب</label><input data-m="fault" value="${esc(m.fault || '')}"></div>
      <div class="row">
        <div><label>تاريخ الزيارة</label>${dmyField('dmyvisitDate6', esc(m.visitDate || ''), { target: '#dmyvisitDate6' })}<input id="dmyvisitDate6" type="hidden" data-m="visitDate" value="${esc(m.visitDate || '')}"></div>
        <div><label>الصنايعي</label><select data-m="workerId">
          <option value="">—</option>
          ${state.workers.map((w) => `<option value="${esc(w.id)}" ${w.id === m.workerId ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}
        </select></div>
      </div>
      ${isNew ? '' : `<div class="tabs" style="margin-top:10px">
        ${MAINT_STATUS.map((s) => `<button class="btn" data-ms="${s.key}" aria-pressed="${(m.status || 'open') === s.key}">${s.name}</button>`).join('')}
      </div>`}
    </div>
    <div class="card">
      <h2>التسعير</h2>
      <div class="field"><label>أجرة اليد</label><input type="text" inputmode="decimal" data-m="labor" value="${esc(m.labor || '')}"></div>
      <h2 style="margin-top:10px">قطع ومصلحات</h2>
      <div id="parts">${(m.parts || []).map((p, i) => `<div class="row" style="margin-bottom:8px">
        <div style="flex:2"><input data-p="${i}" data-f="name" value="${esc(p.name || '')}" placeholder="اسم القطعة"></div>
        <div><input data-p="${i}" data-f="qty" type="text" inputmode="decimal" value="${esc(p.qty == null ? 1 : p.qty)}" placeholder="عدد"></div>
        <div><input data-p="${i}" data-f="price" type="text" inputmode="decimal" value="${esc(p.price || '')}" placeholder="سعر"></div>
        <button class="x" data-delp="${i}">✕</button></div>`).join('')}</div>
      <button class="btn block" id="addPart">+ قطعة</button>
      <div class="sum" style="margin-top:10px"><span>القطع</span><span>${egp(tot.partsTotal)}</span></div>
      <div class="sum"><span>أجرة اليد</span><span>${egp(tot.labor)}</span></div>
      <div class="sum" style="font-size:18px;font-weight:700"><span>الإجمالي</span><span>${egp(tot.total)}</span></div>
    </div>
    <button class="btn primary block" id="saveM">${isNew ? 'حفظ الطلب' : 'حفظ التعديلات'}</button>
    ${isNew ? '' : `<button class="btn block" id="mToInvoice" style="margin-top:8px">تحويل لفاتورة</button>`}`;

  const root = view();
  const refresh = () => viewMaintenanceItem(isNew ? 'new' : m.id);
  root.addEventListener('input', (e) => {
    const t2 = e.target;
    if (t2.dataset.m) { m[t2.dataset.m] = t2.value; if (t2.dataset.m === 'customerId') { const c = customerOf(t2.value); m.customer = c ? { ...c } : m.customer; m.address = (c && c.address) || m.address; } }
    else if (t2.dataset.p != null) { const i = Number(t2.dataset.p); m.parts[i] = { ...(m.parts[i] || {}), [t2.dataset.f]: t2.value }; }
  });
  root.addEventListener('change', (e) => { if (e.target.dataset.m === 'customerId') refresh(); });
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'addPart') { m.parts = [...(m.parts || []), { name: '', qty: 1, price: '' }]; refresh(); }
    if (b.dataset.delp != null) { m.parts.splice(Number(b.dataset.delp), 1); refresh(); }
    if (b.dataset.ms) { m.status = b.dataset.ms; refresh(); }
    if (b.id === 'saveM') {
      const t3 = maintenanceTotals(m);
      if (!m.customerId) { toast('اختار العميل'); return; }
      if (!(t3.total > 0)) { toast('اكتب أجرة يد أو قطعة'); return; }
      const rec = { ...m, parts: t3.parts, total: t3.total, workshopId: wid() };
      if (!rec.customer || !rec.customer.name) { const c = customerOf(rec.customerId); rec.customer = c ? { ...c } : rec.customer; }
      await db.put('maintenance', rec);
      state.maintenance = [...(state.maintenance || []).filter((x) => x.id !== rec.id), rec];
      state.maintDraft = null;
      toast('تم'); location.hash = `#/maintenance/${rec.id}`;
    }
    if (b.id === 'mToInvoice') {
      if (m.invoiceId) { toast('الطلب ده اتفوتر قبل كده'); return; }
      const t3 = maintenanceTotals(m);
      const number = nextInvoiceNumber(state.invoices, state.counters.invoice);
      const pseudo = {
        id: m.id, customerId: m.customerId, customer: m.customer, total: t3.total,
        itemsTotal: t3.labor, extrasTotal: t3.partsTotal, areaM2: 0, deposit: 0,
        lines: [{ name: 'صيانة', size: '—', areaM2: 0, pricePerM2: 0, total: t3.labor, count: 1 }],
        extraLines: t3.parts.map((p) => ({ name: p.name, qty: p.qty, unit: 'قطعة', amount: p.amount }))
      };
      // الفاتورة لازم تاخد نفس إعدادات الفواتير العادية (رقم ضريبي + عميل)،
      // وإلا الضريبة بتتحسب على {} وتطلع «مفيش ضريبة» — فاتورة صيانة من غير ضريبة.
      const inv = {
        ...invoiceFromOrder(pseudo, number, { customer: customerOf(m.customerId) || m.customer, settings: state.settings }),
        workshopId: wid(), kind: 'maintenance', sourceId: m.id
      };
      inv.currency = inv.currency || moneyCurrency().code;
  await db.put('invoices', inv); state.invoices.push(inv);
      state.counters.invoice = number;
      await db.put('settings', { key: 'counters', value: state.counters });
      m.invoiceId = inv.id; await db.put('maintenance', m);
      toast('تم إنشاء الفاتورة ' + number);
      location.hash = `#/invoice/${inv.id}`;
    }
  });
}

// ===== تصدير Excel: كل تقرير بيطلع ورقة xlsx تفتح على الموبايل =====
function exportXlsx(base, sheets) {
  // التصدير بند مدفوع: البوابة هنا مش في الشاشة — كان بيفلت من ٤ شاشات
  if (!hasPro(state.settings, 'excel')) { toast(t('pro.excelToast')); location.hash = '#/subscribe'; return; }
  try {
    const bytes = buildXlsx(sheets);
    const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = xlsxFileName(base);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('ملف Excel اتنزّل');
  } catch (e) { toast('التصدير مش متاح: ' + e.message); }
}

// ===== رسم القطاع: مربع الحلق وجواه الدرفة =====
function profileSvg(ps, size = 46) {
  const v = ps.visual || {};
  const f = pnum(v.frameMm) || pnum(ps.widthMm) || 40;
  const sa = pnum(v.sashMm) || Math.round(f * 0.7);
  const d = pnum(v.depthMm) || f;
  const max = Math.max(f, d, 1);
  const scale = 28 / max;
  const W = Math.max(11, Math.round(f * scale));
  const H = Math.max(11, Math.round(d * scale));
  const I = Math.max(6, Math.round(Math.min(sa * scale, W - 6)));
  const x = (44 - W) / 2, y = (44 - H) / 2;
  const ix = x + 3, iy = y + 3, iw = Math.max(4, W - 6), ih = Math.max(4, H - 6);
  return `<svg width="${size}" height="${size}" viewBox="0 0 44 44" aria-hidden="true" style="color:var(--ink);flex:0 0 auto">
    <rect x="${x}" y="${y}" width="${W}" height="${H}" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/>
    <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="1.5" fill="none" stroke="currentColor" stroke-width="1" opacity=".3"/>
    <rect x="${(44 - I) / 2}" y="${(44 - I) / 2}" width="${I}" height="${I}" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7" opacity=".75"/>
  </svg>`;
}

// ===== تقرير المواد الخام: نماذج ومشروع =====
function materialsOf(order) {
  const settings = settingsForMaterial(state.settings, order.material || 'aluminium');
  return { report: materialsReport(draftFromOrder(order), settings), settings };
}

function viewMaterialsReport(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) { location.hash = '#/orders'; return; }
  const { report } = materialsOf(order);
  const mode = viewMaterialsReport.mode || 'models';
  setHeader('المواد الخام', `#/order/${orderId}`);

  const tabs = `<div class="tabs" style="margin-bottom:10px">
    <button class="btn" data-mode="models" aria-pressed="${mode === 'models'}">النماذج</button>
    <button class="btn" data-mode="project" aria-pressed="${mode === 'project'}">المشروع</button>
  </div>`;

  const totalCard = `<div class="card">
    <div class="sum"><span>الوحدات</span><b>${report.totals.units}</b></div>
    <div class="sum"><span>القطع</span><span>${report.totals.pieces}</span></div>
    <div class="sum"><span>الأعواد</span><span>${report.totals.bars}</span></div>
    <div class="sum"><span>الهالك</span><span>${report.totals.wastePct}٪</span></div>
    <div class="sum"><span>الأمتار</span><span>${report.totals.meters} م</span></div>
    <div class="sum"><span>الكيلو</span><span>${report.totals.kg}</span></div>
    <div class="sum"><span>${esc(t('rep.unitWeight'))}</span><b>${(() => {
      const known = report.units.filter((u) => u.weightKg != null);
      if (!known.length) return t('rep.weightUnknown');
      const sum = known.reduce((a, u) => a + u.weightKg, 0);
      return arDigits(Math.round(sum * 10) / 10) + ' ' + t('rep.kg');
    })()}</b></div>
    ${(report.totals.marbleMetres || 0) > 0 ? `<div class="sum"><span>الرخامة</span><span>${report.totals.marbleMetres} م · ${(report.marble || []).map((m) => esc(m.name) + (m.pricePerM != null ? ' ' + egp(m.pricePerM) + '/م' : ' — سعر المتر مش متسجل')).join(' · ')}</span></div>
    <div class="sum"><span>تكلفة الرخامة</span><b>${report.totals.marbleCost != null ? egp(report.totals.marbleCost) : 'السعر مش متسجل'}</b></div>` : ''}
    ${moneyVisible() ? `<div class="sum"><span>تكلفة المواد</span><b>${report.totals.materialsCost != null ? egp(report.totals.materialsCost) : 'مش متسجل'}</b></div>` : ''}
  </div>`;

  const pieceRows = (pieces) => pieces.map((p) => `<div class="item" style="margin-bottom:6px">
      <div class="grow"><div class="name">${p.count} × ${p.netMm} مم</div>
      <div class="sub">${esc(p.method)} · قص ${p.cutMm} مم${p.allowanceMm ? ` · بدل ${p.allowanceMm}` : ''}</div></div>
      <div class="amt">${p.cutMm} مم</div></div>`).join('');

  let body = '';
  if (!report.units.length) {
    body = `<div class="card"><p>مفيش وحدات بمقاس في الأمر ده — ضيف وحدة الأول.</p></div>`;
  } else if (mode === 'models') {
    body = report.units.map((u) => `<div class="card">
      <div class="prow">
        <div class="pinfo"><div class="pname">${esc(u.name)}</div>
        <div class="muted">${esc(u.size)} سم × ${u.count} · ${u.areaM2} م²${u.kind === 'sheets' ? '' : ` · <b>${u.weightKg != null ? arDigits(u.weightKg) + ' كجم' : t('rep.weightUnknown')}</b>`}${u.handleCm ? ` · ${esc(t('rep.handle'))} ${arDigits(u.handleCm)} ${esc(t('rep.cm'))}` : ''}</div></div>
        <div class="pamt">${u.kind === 'sheets' ? u.sheets.sheets + ' لوح' : u.bars + ' عود'}</div>
      </div>
      ${u.kind === 'sheets'
        ? `<div class="muted" style="margin-top:8px">${esc(u.sheets.material)} — ${u.sheets.sheets} لوح · هالك ${u.sheets.wastePct}٪</div>`
        : u.groups.map((g) => `<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px">
            <div class="row" style="justify-content:space-between"><b>${esc(g.psName)}${g.code ? ' — ' + esc(g.code) : ' — كود مش متسجل'}</b>
            <span class="muted">${esc(g.roleName)} · ${g.count} قطعة · ${g.bars} عود ${g.barLengthMm}</span></div>
            ${pieceRows(g.pieces)}
          </div>`).join('')}
    </div>`).join('');
  } else {
    body = report.groups.map((g) => `<div class="card">
      <div class="prow">
        ${profileSvg(g, 42)}
        <div class="pinfo"><div class="pname">${esc(g.psName)}</div>
          <div class="muted">${g.code ? 'كود ' + esc(g.code) : 'كود مش متسجل'} · ${esc(g.materialName)}</div></div>
        <div class="pamt">${g.bars} عود</div>
      </div>
      <div class="sum"><span>${esc(g.roleName)}</span><span>${g.count} قطعة · ${esc(g.method)}</span></div>
      <div class="sum"><span>الأمتار</span><span>${g.meters} م × ${g.barLengthMm} مم</span></div>
      <div class="sum"><span>الحزمة</span><span>${g.packs != null ? g.packs + ' حزمة (' + g.bundleBars + ' عود)' : 'مش متسجلة'}</span></div>
      <div class="sum"><span>الكيلو</span><span>${g.kg != null ? g.kg : 'مش متسجل'}</span></div>
      <div class="sum"><span>التكلفة</span><b>${g.cost != null ? egp(g.cost) : 'السعر مش متسجل'}</b></div>
      <div style="margin-top:8px">${pieceRows(g.pieces)}</div>
    </div>`).join('');

    if (report.glass.length) {
      body += `<div class="card"><h2>الزجاج</h2>${report.glass.map((g) => `<div class="sum"><span>${esc(g.name)} ${g.wCm}×${g.hCm} × ${g.qty}</span><b>${g.cost != null ? egp(g.cost) : 'السعر مش متسجل'}</b></div>`).join('')}</div>`;
    }
    if (report.accessories.length) {
      body += `<div class="card"><h2>الإكسسوار</h2>${report.accessories.map((a) => `<div class="sum"><span>${esc(a.name)} — ${a.qty} ${esc(a.unit)}</span><b>${a.cost != null ? egp(a.cost) : 'السعر مش متسجل'}</b></div>`).join('')}</div>`;
    }
    if (report.missing.length) {
      body += `<div class="card"><h2>ناقص أسعار</h2>${report.missing.map((m) => `<div class="muted">• ${esc(m)}</div>`).join('')}
        <a class="btn block" href="#/settings/profiles" style="margin-top:8px">افتح القطاعات وسجّل الأسعار</a></div>`;
    }
    if (report.warnings.length) {
      body += `<div class="card"><h2>ملاحظات</h2>${report.warnings.map((w) => `<div class="muted">• ${esc(w)}</div>`).join('')}</div>`;
    }
  }

  view().innerHTML = `${tabs}${totalCard}${body}
    <button class="btn primary block" id="xlsxMat">تصدير Excel</button>
    <button class="btn block" id="printMat" style="margin-top:8px">طبع / PDF</button>
    <button class="btn block" id="waMat" style="margin-top:8px">واتساب</button>
    <div style="height:12px"></div>`;

  const root = view();
  root.querySelectorAll('[data-mode]').forEach((b) => {
    b.onclick = () => { viewMaterialsReport.mode = b.dataset.mode; viewMaterialsReport(orderId); };
  });
  $('#xlsxMat', root).onclick = () => exportXlsx(`مواد-${(order.customer || {}).name || order.date}`, reportSheets(report));
  $('#waMat', root).onclick = () => {
    const rows = (mode === 'models' ? modelsRows(report) : projectRows(report));
    const text = [
      `المواد الخام — ${(order.customer || {}).name || order.date}`,
      `الأعواد ${report.totals.bars} · الأمتار ${report.totals.meters} م · الكيلو ${report.totals.kg}`,
      ...rows.slice(2).filter((r) => r && r.length && r[0]).map((r) => r.filter((x) => x !== '' && x != null).join(' · '))
    ].join('\n');
    shareText('تقرير المواد الخام', text);
  };
  $('#printMat', root).onclick = () => {
    const rows = (mode === 'models' ? modelsRows(report) : projectRows(report))
      .map((r) => (r || []).join(' | ')).join('\n');
    const w = window.open('', '_blank');
    if (!w) { toast('المتصفح منع فتح نافذة الطبع'); return; }
    w.document.write(`<pre style="font-family:monospace;direction:rtl;font-size:12px;white-space:pre-wrap">${esc(rows)}</pre>`);
    w.document.close(); w.focus(); w.print();
  };
}

// ===== القطاعات والتخصيم: كتالوج مفتوح =====
// الأسعار التقديرية: أي رقم تقديري بيدخل الحساب لازم يبان — مينا يعرف إنه مش من فاتورة شراء
function estimatedPriceNote(order, settings) {
  const profiles = (settings && settings.profileSystems) || {};
  const keys = [...new Set(((order && order.units) || []).map((u) => u.profileSystem).filter(Boolean))];
  const est = keys
    .map((k) => ({ key: k, p: profiles[k] }))
    .filter((x) => x.p && ['estimate', LISTED_SOURCE].includes(x.p.priceSource || (x.p.source === 'estimate' ? 'estimate' : '')));
  if (!est.length) return '';
  const names = est.map((x) => `${x.p.name || x.key}${x.p.priceAsOf ? ' (' + arDate(x.p.priceAsOf) + ')' : ''}`).join(' · ');
  const listed = est.filter((x) => (x.p.priceSource || '') === LISTED_SOURCE);
  const key = listed.length === est.length ? 'prices.listedNote' : 'prices.estimatedNote';
  return `<p class="muted" style="font-size:12px;color:#b45309">${t(key, { n: names })}</p>`;
}

// إعدادات التكلفة: أجور منشورة بمداها، ونسب ورشة افتراضيها صفر (مش متسجل)
function viewCosts() {
  setHeader(t('cost2.title'), '#/settings');
  const S = state.settings;
  const costs = S.costs || {};
  const wages = costs.wages || {};
  const m2PerDay = costs.m2PerDay || '';
  const rates = overheadRates(S);
  const sug = suggestedLabour(S);
  const scrap = scrapSuggestion(state.deliveries || [], state.offcuts || []);
  const flags = costFlags(S);
  const wageRows = wagesOf(S);
  const warns = wageRows.map((w) => ({ w, warn: wageWarning(w.value, { days: DEFAULT_WORK_DAYS, date: todayISO() }) }));
  view().innerHTML = `
    <div class="card">
      <p class="note" style="margin:0 4px 8px">${t('cost2.intro')}</p>
      ${flags.estimated ? `<p class="muted" style="font-size:12px;color:#b45309">${t('cost2.flag')}</p>` : ''}
    </div>
    <div class="card">
      <h2>${t('cost2.wages')}</h2>
      ${warns.map(({ w, warn }) => `<div class="field">
        <label>${esc(w.name)} — ${t('cost2.perDay')}</label>
        <div class="row">
          <input data-wage="${esc(w.key)}" type="text" inputmode="decimal" value="${esc(w.value)}" placeholder="${t('cost2.notRecorded')}" style="flex:1">
          <button class="btn" data-pub="${esc(w.key)}">${t('cost2.usePublished', { p: egp(w.published) })}</button>
        </div>
        <div class="muted" style="font-size:12px">${t('cost2.range', { a: egp(w.min), b: egp(w.max) })} · ${esc(w.source)}</div>
        ${w.isDefault ? `<div class="muted" style="font-size:12px">${t('cost2.defaultWage', { l: DEFAULT_WAGE_LABEL })}</div>` : ''}
        ${warn.below ? `<div class="muted" style="font-size:11px;color:var(--accent,#c00)">${t('cost2.belowFloor', { m: egp(warn.monthly), f: egp(warn.floor) })}</div>` : ''}
      </div>`).join('')}
      <div class="field"><label>${t('cost2.m2PerDay')}</label>
        <input id="m2PerDay" type="text" inputmode="decimal" value="${esc(m2PerDay)}" placeholder="${t('cost2.m2PerDayHint')}">
        <div class="muted" style="font-size:11px">${t('cost2.m2PerDayNote')}</div>
      </div>
      <div class="sum"><span>${t('cost2.suggestedFab')}</span><b>${sug.ready ? egp(sug.fabricationPerM2) + '/م²' : t('cost2.notRecorded')}</b></div>
      ${sug.ready ? `<button class="btn block" id="applyFab" style="margin-top:8px">${t('cost2.applyFab', { p: egp(sug.fabricationPerM2) })}</button>` : ''}
    </div>
    <div class="card">
      <h2>${t('cost2.overheads')}</h2>
      <p class="muted" style="font-size:12px;margin:0 4px 8px">${t('cost2.overheadsNote')}</p>
      ${rates.map((r) => `<div class="field">
        <label>${t('cost2.overheadLabel', { n: esc(r.name) })}</label>
        <input data-oh="${esc(r.key)}" type="text" inputmode="decimal" value="${r.pct > 0 ? esc(r.pct) : ''}" placeholder="${t('cost2.notRecorded')}">
        <div class="muted" style="font-size:11px">${esc(r.exampleNote)}${r.examplePct ? ' · ' + t('cost2.examplePct', { p: r.examplePct }) : ''}</div>
      </div>`).join('')}
      <div class="sum"><span>${t('cost2.overheadTotal')}</span><b>${t('cost2.pctValue', { p: overheadTotal(S) })}</b></div>
    </div>
    <div class="card">
      <h2>${t('cost2.scrap')}</h2>
      <p class="muted" style="font-size:12px;margin:0 4px 8px">${t('cost2.scrapNote')}</p>
      <div class="sum"><span>${t('cost2.scrapNow')}</span><b>${scrap.pct == null ? t('cost2.notRecorded') : scrap.pct + '٪'}</b></div>
      ${scrap.pct != null ? `<button class="btn block" id="applyScrap" style="margin-top:8px">${t('cost2.applyScrap', { p: scrap.pct })}</button>` : ''}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  const save = async () => {
    S.costs = S.costs || {};
    S.costs.wages = S.costs.wages || {};
    S.costs.overheads = S.costs.overheads || {};
    // م²/يوم بيتكتب من الخانة نفسها بس — لو اتكتب هنا بالرقم القديم بيمسح اللي المستخدم كتبه
    await saveWorkshop();
    await db.saveSettings(S);
  };
  root.querySelectorAll('[data-wage]').forEach((inp) => {
    inp.addEventListener('change', async () => {
      S.costs = S.costs || {};
      S.costs.wages = S.costs.wages || {};
      S.costs.wages[inp.dataset.wage] = num(inp.value) || null;
      await save();
      viewCosts();
    });
  });
  root.querySelectorAll('[data-pub]').forEach((b) => {
    b.onclick = async () => {
      const w = WAGE_KINDS.find((x) => x.key === b.dataset.pub);
      S.costs = S.costs || {};
      S.costs.wages = S.costs.wages || {};
      S.costs.wages[w.key] = w.published;
      await save();
      toast(t('cost2.saved'));
      viewCosts();
    };
  });
  root.querySelectorAll('[data-oh]').forEach((inp) => {
    inp.addEventListener('change', async () => {
      S.costs = S.costs || {};
      S.costs.overheads = S.costs.overheads || {};
      S.costs.overheads[inp.dataset.oh] = num(inp.value) || 0;
      await save();
      viewCosts();
    });
  });
  const m2 = root.querySelector('#m2PerDay');
  if (m2) m2.addEventListener('change', async () => {
    S.costs = S.costs || {};
    S.costs.m2PerDay = num(m2.value) || null;
    await save();
    viewCosts();
  });
  const applyFab = root.querySelector('#applyFab');
  if (applyFab) applyFab.onclick = async () => {
    S.labour = S.labour || {};
    S.labour.fabricationPerM2 = sug.fabricationPerM2;
    await save();
    toast(t('cost2.appliedFab'));
    viewCosts();
  };
  const applyScrap = root.querySelector('#applyScrap');
  if (applyScrap) applyScrap.onclick = async () => {
    S.pricing = S.pricing || {};
    S.pricing.wastePct = scrap.pct;
    await save();
    toast(t('cost2.appliedScrap'));
    viewCosts();
  };
}

// إعدادات الضريبة: النسبة ورقم الورشة الضريبي. من غير الرقم، فاتورة العميل
// المسجل بتطلع بلا سطر ضريبة (وده مقصود، مش خطأ).
function viewTaxSettings() {
  setHeader(t('tax.settingsTitle'), '#/settings');
  const S = state.settings;
  const tax = S.tax || {};
  const rate = tax.rate == null ? DEFAULT_TAX_RATE : tax.rate;
  const number = tax.number || '';
  const rateNum = Number(rate);
  view().innerHTML = `
    <div class="card">
      <p class="note" style="margin:0 4px 8px">${t('tax.settingsIntro')}</p>
      <div class="field"><label>${t('tax.rate')}</label>
        <input id="taxRate" type="text" inputmode="decimal" value="${esc(rate)}">
        <div class="muted" style="font-size:12px">${t('tax.rateNote')}</div>
      </div>
      <div class="field"><label>${t('tax.number')}</label>
        <input id="taxNumber" value="${esc(number)}" data-keep-latin placeholder="${t('tax.numberHint')}">
        <div class="muted" style="font-size:12px">${t('tax.numberNote')}</div>
      </div>
      ${!String(number).trim() ? `<p class="muted" style="font-size:12px;color:#b45309">${t('tax.missingNumber')}</p>` : ''}
      ${!(rateNum > 0) ? `<p class="muted" style="font-size:12px;color:#b45309">${t('tax.zeroRate')}</p>` : ''}
      <button class="btn primary block" id="taxSave" style="margin-top:8px">${t('tax.save')}</button>
    </div>
    <div class="card">
      <h2>${t('tax.howItWorks')}</h2>
      <div class="muted" style="font-size:12px">${t('tax.rules')}</div>
    </div>`;
  const save = async () => {
    S.tax = S.tax || {};
    await saveWorkshop();
    await db.saveSettings(S);
  };
  $('#taxSave').onclick = async () => {
    const r = num($('#taxRate').value);
    S.tax = S.tax || {};
    S.tax.rate = Number.isFinite(r) && r >= 0 ? r : DEFAULT_TAX_RATE;
    S.tax.number = String($('#taxNumber').value || '').trim();
    await save();
    toast(t('tax.savedSettings'));
    viewTaxSettings();
  };
}

// المزامنة مع السيرفر: اختيارية بالكامل. لو مقفولة أو مفيش نت، الشاشة دي
// بتقول الحالة وبس، والتطبيق شغال زي ما هو.
// اسم المستند زي ما المستخدم شايفه: «فاتورة رقم ١٠٠١» بدل «invoice · inv1»
function syncDocName(row) {
  const kindKey = `sync.doc.${row.kind}`;
  const kindName = t(kindKey);
  const name = kindName === kindKey ? (row.kind || t('sync.doc.other')) : kindName;
  return row.number ? `${name} ${t('sync.docNo', { n: arDigits(row.number) })}` : name;
}

// شاشة تسجيل أنواع الرخام: اسم + لون، وبتظهر على طول في خانة الرخامة في التصميم
function viewMarbleSettings() {
  setHeader(t('marble.title'), '#/settings');
  const rows = marbleList(state.settings || {});
  view().innerHTML = `
    <div class="card">
      <h2>${t('marble.title')}</h2>
      <p class="muted" style="font-size:12px">${t('marble.note')}</p>
      <div class="field"><label for="mbName">${t('marble.name')}</label><input id="mbName" type="text" autocomplete="off" placeholder="${esc(t('marble.namePh'))}"></div>
      <div class="field"><label for="mbHex">${t('marble.color')}</label>
        <input id="mbHex" type="color" value="#e8e3d9" style="height:48px;width:100%">
      </div>
      <button class="btn primary block" id="mbAdd">${t('marble.add')}</button>
      <p class="muted" id="mbMsg" style="font-size:12px" role="status"></p>
    </div>
    <div class="list">
      ${rows.length ? rows.map((m) => `<div class="item">
        <div class="grow"><div class="name"><span class="swatch" style="background:${esc(m.hex || '#cccccc')};display:inline-block;width:14px;height:14px;border-radius:3px;margin-inline-end:6px"></span>${esc(m.name)}</div></div>
        <div style="flex:1"><label>سعر المتر (ج)</label><input data-mbprice="${esc(m.key)}" type="text" inputmode="decimal" value="${Number(m.pricePerM) > 0 ? esc(m.pricePerM) : ''}" placeholder="—"></div>
        <button class="btn" data-mbdel="${esc(m.key)}">${t('marble.remove')}</button>
      </div>`).join('') : `<div class="empty">${t('marble.empty')}</div>`}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  const msg = (txt) => { const el = root.querySelector('#mbMsg'); if (el) el.textContent = txt; };
  root.querySelector('#mbAdd').onclick = async () => {
    const name = (root.querySelector('#mbName') || {}).value || '';
    const hex = (root.querySelector('#mbHex') || {}).value || '';
    const res = addMarble(state.settings || {}, { name, hex });
    if (!res.ok) { msg(t(res.code === 'duplicate' ? 'marble.duplicate' : 'marble.needName')); return; }
    state.settings = res.settings;
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast(t('marble.saved'));
    viewMarbleSettings();
  };
  root.querySelectorAll('[data-mbprice]').forEach((inp) => {
    inp.onchange = async () => {
      const v = num(inp.value);
      state.settings = setMarblePrice(state.settings || {}, inp.dataset.mbprice, v);
      await saveWorkshop();
      await db.saveSettings(state.settings);
      toast(v > 0 ? 'اتحفظ سعر المتر' : 'السعر اتشال — الرخامة هتبقى «السعر مش متسجل»');
    };
  });
  root.querySelectorAll('[data-mbdel]').forEach((b) => {
    b.onclick = async () => {
      if (!await confirmSheet(t('marble.removeConfirm'))) return;
      state.settings = removeMarble(state.settings || {}, b.dataset.mbdel);
      await saveWorkshop();
      await db.saveSettings(state.settings);
      viewMarbleSettings();
    };
  });
}

function viewSyncSettings() {
  if (OFFLINE_ONLY) {
    setHeader(t('sync.title'), '#/settings');
    view().innerHTML = `<div class="card" style="margin-top:16px">
      <h2>${t('sync.offlineTitle')}</h2>
      <p class="note" style="margin:0 4px 10px">${esc(OFFLINE_NOTE)}</p>
      <a class="btn primary block" href="#/settings">${t('sync.offlineBack')}</a>
    </div>`;
    return;
  }
  setHeader(t('sync.title'), '#/settings');
  const info = syncInfo();
  const st = statusText();
  const conflicts = conflictsList().filter((c) => !c.resolved);
  const last = (() => {
    if (!info.lastSync) return '';
    const d = new Date(info.lastSync);
    if (Number.isNaN(d.getTime())) return '';
    const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return arTime(hm) + ' · ' + arDate(iso);
  })();
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>${t('sync.state')}</span><b>${st.label}</b></div>
      ${last ? `<div class="sum"><span>${t('sync.lastAt')}</span><span>${esc(last)}</span></div>` : ''}
      ${info.pending ? `<div class="sum"><span>${t('sync.pending', { n: arDigits(info.pending) })}</span><span></span></div>` : ''}
      ${info.configured ? `<button class="btn primary block" id="syncNow" style="margin-top:8px">${t('sync.now')}</button>` : ''}
      <p class="muted" style="font-size:12px;margin:8px 4px 0">${info.configured ? (info.lastError ? t('sync.offlineNote') : t('sync.onNote')) : t('sync.offNote')}</p>
    </div>
    ${info.configured ? `
    <div class="card">
      <h2>${t('sync.account')}</h2>
      <div class="sum"><span>${t('sync.workshop')}</span><span>${esc(info.workshopName || '—')}</span></div>
      <label class="row" style="align-items:center;gap:6px;margin-top:6px"><input type="checkbox" id="syncAuto" ${info.auto ? 'checked' : ''}> ${t('sync.auto')}</label>
      <div class="muted" style="font-size:12px">${t('sync.autoNote')}</div>
      <button class="btn block" id="syncSignOut" style="margin-top:8px">${t('sync.signOut')}</button>
    </div>
    <div class="card">
      <button class="btn block" id="syncPairMore">${t('sync.addDevice')}</button>
      <p id="syncMsg" class="muted" role="status"></p>
      <input id="syncInvite" hidden readonly autocomplete="off" data-keep-latin>
      <button id="syncCopyInvite" class="btn" hidden>${t('sync.copyCode')}</button>
      <details id="syncDevices"><summary>${t('sync.devices')}</summary><div id="syncDeviceList"></div></details>
    </div>` : `
    <div class="card">
      <h2>${t('sync.signIn')}</h2>
      <p class="muted" style="font-size:12px;margin:0 4px 8px">${t('sync.pairNote')}</p>
      <div class="field"><label for="syncActivateCode">${t('sync.activateCode')}</label><input id="syncActivateCode" type="password" autocomplete="off" data-keep-latin></div>
      <button class="btn primary block" id="syncActivate">${t('sync.activate')}</button>
      <div class="field" style="margin-top:12px"><label for="syncCode">${t('sync.pairCode')}</label><input id="syncCode" type="password" autocomplete="off" data-keep-latin></div>
      <button class="btn block" id="syncEnter">${t('sync.linkDevice')}</button>
      <p class="muted" id="syncMsg" style="font-size:12px"></p>
      <p class="muted" style="font-size:12px;margin:10px 4px 0">${t('sync.needsAccount')}</p>
    </div>`}
    ${conflictRows(conflicts).length ? `
    <div class="card">
      <h2>${t('sync.conflictTitle')}</h2>
      <p class="muted" style="font-size:12px">${t('sync.conflictNote')}</p>
      ${conflictRows(conflicts).map((r) => `<div class="field" style="border-top:1px solid var(--line);padding-top:10px">
        <div class="sum">
          <span>${esc(syncDocName(r))}${r.count > 1 ? ` <span class="badge">${esc(t('sync.conflictTimes', { n: arDigits(r.count) }))}</span>` : ''}</span>
          <span class="muted">${esc(arDate(conflictAt(r.at) || todayISO()))}</span>
        </div>
        ${r.localMoney != null || r.serverMoney != null ? `<div class="sum" style="margin-top:4px"><span>${t('sync.myVersion')}</span><b>${r.localMoney != null ? egp(r.localMoney) : t('sync.moneyUnknown')}</b></div>
        <div class="sum"><span>${t('sync.serverVersion')}</span><b>${r.serverMoney != null ? egp(r.serverMoney) : t('sync.moneyUnknown')}</b></div>
        ${r.sameMoney ? `<div class="muted" style="font-size:12px">${t('sync.sameMoney')}</div>` : ''}` : ''}
        <div class="row" style="margin-top:8px">
          <button class="btn" data-keep-local="${esc(r.key)}">${t('sync.keepLocal')}</button>
          <button class="btn" data-keep-server="${esc(r.key)}">${t('sync.keepServer')}</button>
        </div>
        <details style="margin-top:8px"><summary class="muted" style="font-size:11px">${t('sync.conflictDiagnostics')}</summary>
          <div class="muted" style="font-size:11px;word-break:break-all">${esc(r.kind)} · ${esc(r.docId)}${r.indexes.length ? ` · ${esc(conflicts[r.indexes[0]] && (conflicts[r.indexes[0]].local || {}).hlc || '')} / ${esc(conflicts[r.indexes[0]] && (conflicts[r.indexes[0]].server || {}).hlc || '')}` : ''}</div>
        </details>
      </div>`).join('')}
    </div>` : ''}
    <div style="height:12px"></div>`;
  const root = view();
  // لو الشاشة اتفتحت قبل ما إعدادات المزامنة تتحمّل، بنستنى التحميل ونعيد الرسم
  // (من غير ده الشاشة بتقول «مش مفعّل» وهي مفعّلة، وده لبس للمستخدم)
  if (!info.configured) {
    syncBoot().then(() => { if (syncConfigured()) viewSyncSettings(); }).catch(() => {});
  }
  // التعارضات بتتحمل من المخزن بعد أول رسم: من غير إعادة الرسم دي المستخدم بيفتح الشاشة
  // ومش شايف التعارض اللي مستني قراره.
  if (!conflicts.length) {
    let tries = 0;
    const waitConflicts = () => {
      if (location.hash !== '#/settings/sync') return;
      if (conflictsList().some((c) => !c.resolved)) { viewSyncSettings(); return; }
      if (++tries < 60) setTimeout(waitConflicts, 500);
    };
    syncBoot().catch(() => {});
    setTimeout(waitConflicts, 200);
  }
  const msg = (txt) => { const el = root.querySelector('#syncMsg'); if (el) el.textContent = txt; };
  const now = root.querySelector('#syncNow');
  if (now) now.onclick = async () => {
    now.disabled = true; now.textContent = t('sync.working');
    await syncNow({ reason: 'manual' });
    viewSyncSettings();
  };
  const stillHere = () => !!root.querySelector('#syncMsg') && location.hash === '#/settings/sync';
  const act = root.querySelector('#syncActivate');
  if (act) act.onclick = async () => {
    const input = root.querySelector('#syncActivateCode');
    const code = input.value.trim();
    if (!code) { msg(t('sync.needActivateCode')); return; }
    act.disabled = true;
    msg(t('sync.activating'));
    try {
      const j = await activateDevice(code, '', wid());
      input.value = '';
      msg(t('sync.activated', { name: j.workshop.name }));
      await syncNow({ reason: 'first' });
      viewSyncSettings();
    } catch (e) {
      act.disabled = false;
      msg(t(e.message === 'activate-denied' ? 'sync.badActivate' : e.message === 'pair-existing' ? 'sync.alreadyPaired' : 'sync.activateFailed'));
    }
  };
  const enter = root.querySelector('#syncEnter');
  if (enter) enter.onclick = async () => {
    const input=root.querySelector('#syncCode');
    const code=input.value.trim();
    if (!code) { msg(t('sync.needPairCode')); return; }
    const localId=wid();
    if (!await confirmSheet(t('sync.pairConfirm'))) return;
    enter.disabled=true;
    try {
      await pairDevice(code, '', localId);
      input.value='';
      await syncNow({reason:'first'});
      if (stillHere()) viewSyncSettings();
    } catch (e) { if (stillHere()) msg(t(e.message === 'pair-denied' ? 'sync.badPair' : e.message === 'pair-existing' ? 'sync.alreadyPaired' : 'sync.pairFailed')); }
    finally { enter.disabled=false; }
  };
  const add=root.querySelector('#syncPairMore');
  if (add) add.onclick=async()=>{
    const field=root.querySelector('#syncInvite'),copy=root.querySelector('#syncCopyInvite');
    add.disabled=true;
    try {
      const r=await createPairing(); if (!stillHere()) return;
      field.value=r.code;field.hidden=false;copy.hidden=false;
      msg(t('sync.inviteNote'));
      setTimeout(()=>{field.value='';field.hidden=true;copy.hidden=true;},Math.max(0,r.expiresAt-Date.now()));
    } catch { if(stillHere()) msg(t('sync.pairFailed')); }
    finally {add.disabled=false;}
  };
  const copy=root.querySelector('#syncCopyInvite');
  if(copy) copy.onclick=async()=>{ try {await navigator.clipboard.writeText(root.querySelector('#syncInvite').value);msg(t('sync.copied'));} catch {root.querySelector('#syncInvite').select();} };
  const devices=root.querySelector('#syncDevices');
  async function listDevices() {
    const target=root.querySelector('#syncDeviceList');
    const r=await remoteDevices();
    target.innerHTML=r.devices.map(d=>`<div class="sum"><span>${esc(d.label)}</span>${d.id===r.current ? t('sync.thisDevice') : `<button class="btn" data-revoke-device="${esc(d.id)}">${t('sync.unlink')}</button>`}</div>`).join('');
    target.onclick=async e=>{const id=e.target.closest('[data-revoke-device]')?.dataset.revokeDevice;if(!id || !await confirmSheet(t('sync.revokeConfirm')))return;try{await revokeDevice(id);await listDevices();}catch{msg(t('sync.pairFailed'));}};
  }
  if(devices) devices.ontoggle=()=>{if(devices.open) listDevices().catch(()=>msg(t('sync.pairFailed')));};
  const auto = root.querySelector('#syncAuto');
  if (auto) auto.onchange = async () => { await setAutoSync(auto.checked); toast(t('sync.saved')); };
  const out = root.querySelector('#syncSignOut');
  if (out) out.onclick = async () => {
    if (!await confirmSheet(t('sync.revokeConfirm'))) return;
    try {await signOutSync();viewSyncSettings();} catch {msg(t('sync.pairFailed'));}
  };
  // صف واحد لكل مستند: القرار بيحل كل التعارضات المعلقة على نفس المستند
  const resolveDoc = async (key, choice) => {
    let guard = 0;
    let idx = firstConflictIndex(conflictsList(), key);
    while (idx >= 0 && guard < 50) {
      resolveConflict(idx, choice);
      guard += 1;
      idx = firstConflictIndex(conflictsList(), key);
    }
    await syncNow({ reason: 'conflict' });
    toast(t('sync.saved'));
    viewSyncSettings();
  };
  root.querySelectorAll('[data-keep-local]').forEach((b) => {
    b.onclick = () => resolveDoc(b.dataset.keepLocal, 'local');
  });
  root.querySelectorAll('[data-keep-server]').forEach((b) => {
    b.onclick = () => resolveDoc(b.dataset.keepServer, 'server');
  });
}

// كتالوج السوق: قايمة اختيار أوف لاين — كل سعر معلَّم «سعر معلن» بتاريخه ومصدره
function viewCatalog() {
  setHeader(t('cat.title'), '#/settings/profiles');
  const q = state.catQuery || '';
  const section = state.catSection || '';
  const system = state.catSystem || '';
  const { sections, systems } = catalogFacets();
  const rows = searchCatalog(null, { q, section, system });
  const shown = rows.slice(0, 60);
  const notFound = notFoundList();
  view().innerHTML = `
    <div class="card">
      <p class="note" style="margin:0 4px 8px">${t('cat.intro')}</p>
      <input id="catQ" placeholder="${t('cat.search')}" value="${esc(q)}">
      <div class="row" style="margin-top:8px">
        <select id="catSection" style="flex:1"><option value="">${t('cat.allSections')}</option>
          ${sections.map((x) => `<option value="${esc(x)}" ${x === section ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
        <select id="catSystem" style="flex:1"><option value="">${t('cat.allSystems')}</option>
          ${systems.map((x) => `<option value="${esc(x)}" ${x === system ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
      </div>
      <div class="muted" style="font-size:12px;margin-top:6px">${t('cat.count', { n: rows.length, total: 306 })}</div>
    </div>
    <div class="list">
      ${shown.map((it) => {
        const sale = isSaleOnly(it);
        const warned = isWarned(it);
        const priced = hasPrice(it);
        const label = it.price_label || listedLabel(it.read_date);
        return `<div class="item" style="align-items:flex-start">
          <div class="grow">
            <div class="name">${esc(it.name_ar || it.name_en || it.id)}${warned ? ' ⚠' : ''}</div>
            <div class="sub">${esc(it.code || '')}${it.brand ? ' · ' + esc(it.brand) : ''}${it.unit ? ' · ' + esc(it.unit) : ''}</div>
            <div class="sub" style="font-size:11px">${esc(label)}${it.source_name ? ' · ' + esc(it.source_name) : ''}</div>
            ${it.note ? `<div class="sub" style="font-size:11px">${esc(it.note)}</div>` : ''}
          </div>
          <div class="amt">${(() => {
            const d = catalogDisplay(it);
            if (!priced || d.rate == null) return t('cat.noPrice');
            if (sale) return `${egp(it.price)}<div class="muted" style="font-size:11px">${esc(it.unit || '')}</div>`;
            return `${egp(d.rate)}<span class="muted" style="font-size:11px"> /${esc(d.unitLabel)}</span>
              ${d.barLine ? `<div class="muted" style="font-size:11px">${t('cat.barLine', { u: esc(d.barLine.unit), p: egp(d.barLine.price) })}</div>` : ''}`;
          })()}
            ${priced && catalogDisplay(it).rate != null && !catalogDisplay(it).perUnit ? `<div style="margin-top:6px">${sale
              ? `<button class="btn" data-sale="${esc(it.id)}">${t('cat.asSale')}</button>`
              : `<button class="btn" data-use="${esc(it.id)}">${t('cat.useRate', { p: egp(catalogDisplay(it).rate), u: catalogDisplay(it).unitLabel })}</button>`}</div>` : ''}
          </div>
        </div>`;
      }).join('')}
    </div>
    ${notFound.length ? `<div class="card">
      <h2>${t('cat.notFound')}</h2>
      <p class="muted" style="margin:0 4px 8px">${t('cat.notFoundNote')}</p>
      ${notFound.map((n) => `<div class="sum"><span>${esc(n.item)}</span></div><div class="muted" style="font-size:11px;margin:0 2px 8px">${esc(n.detail)}</div>`).join('')}
    </div>` : ''}
    <div style="height:12px"></div>`;
  const root = view();
  const qIn = root.querySelector('#catQ');
  if (qIn) qIn.addEventListener('input', () => { state.catQuery = qIn.value; viewCatalog(); const n = $('#catQ'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } });
  const sec = root.querySelector('#catSection');
  if (sec) sec.addEventListener('change', () => { state.catSection = sec.value; viewCatalog(); });
  const sys = root.querySelector('#catSystem');
  if (sys) sys.addEventListener('change', () => { state.catSystem = sys.value; viewCatalog(); });
  root.querySelectorAll('[data-use],[data-sale]').forEach((b) => {
    b.onclick = async () => {
      const id = b.dataset.use || b.dataset.sale;
      const item = searchCatalog().find((i) => i.id === id);
      if (!item) return;
      const res = applyCatalogItem(item, state.settings, { date: item.read_date });
      if (res.result === 'refused') {
        toast(res.reason === 'unit-mismatch' ? t('cat.whyUnit')
          : res.reason === 'user-price' ? t('cat.whyUser')
          : res.reason === 'no-profile' ? t('cat.whyNoProfile')
            : res.reason === 'no-price' ? t('cat.whyNoPrice') : t('cat.whyNoRate'));
        return;
      }
      state.settings = res.settings;
      await saveWorkshop();
      await db.saveSettings(state.settings);
      toast(res.result === 'sale' ? t('cat.savedSale') : t('cat.savedProfile', { n: state.settings.profileSystems[res.key].name }));
      viewCatalog();
    };
  });
}

const deductionTypeLabels={sliding:'شباك سحّاب',casement:'شباك مفصلي',door:'باب مفصلي',sliding_door:'باب سحّاب',kitchen:'درفة مطبخ'};
function deductionSelector(setup=false){
  const S=state.settings;
  const types=[...Object.entries(deductionTypeLabels).map(([type,label])=>['aluminium',type,label]),['pvc','sliding','UPVC · شباك سحّاب'],['pvc','casement','UPVC · شباك مفصلي']];
  return `<div class="card" id="deductionPreferences"><h2>${t(setup?'ded.choose':'ded.title')}</h2><p class="muted">${t(setup?'ded.setupIntro':'ded.note')}</p>
    <a class="btn block" style="margin-bottom:12px" href="#/settings/deduction-compare${setup?'/setup':''}">${t('ded.compare')}</a>
    ${types.map(([material,type,label])=>{
      const M=settingsForMaterial(S,material), all=Object.entries(M.profileSystems||{});
      const current=S.profileChoicesConfirmed===true ? M.defaultProfileSystemByType?.[type]||'' : '';
      const items=all.filter(([id,p])=>id===current||p.rules?.[type]);
      return `<label for="ded-${material}-${type}">${esc(label)}</label><select id="ded-${material}-${type}" data-material="${material}" data-default-ded="${type}" style="margin-bottom:8px"><option value="">${t('ded.unset')}</option>${items.map(([id,p])=>`<option value="${esc(id)}" ${id===current?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`;
    }).join('')}
    <button type="button" class="btn primary block" id="saveDeductionDefaults">${t('ded.save')}</button></div>`;
}
function bindDeductionPreferences(root,setup=false){
  const button=$('#saveDeductionDefaults',root);
  button.onclick=async()=>{
    const fields=[...root.querySelectorAll('[data-default-ded]')];
    if(!fields.some(el=>el.value)){toast(t('ded.pickOne'));return;}
    if(!await confirmSheet(t('ded.confirmDefault')))return;
    const workshop=wid(), old=state.settings, next=structuredClone(old);
    next.defaultProfileSystem=null;next.defaultProfileSystemByType={};
    if(next.materials?.pvc){next.materials.pvc.defaultProfileSystem=null;next.materials.pvc.defaultProfileSystemByType={};}
    for(const el of fields){
      const id=el.value,key=el.dataset.defaultDed,material=el.dataset.material;
      if(!id)continue;
      if(!settingsForMaterial(old,material).profileSystems?.[id]){toast(t('ded.unset'));return;}
      (material==='pvc'?next.materials.pvc.defaultProfileSystemByType:next.defaultProfileSystemByType)[key]=id;
    }
    next.profileChoicesConfirmed=true;
    button.disabled=true;
    try{
      const w=state.workshops.find(row=>row.id===workshop);
      if(!w || workshop!==wid())return;
      const updated={...w,settings:next};await db.put('workshops',updated);
      if(workshop!==wid())return;
      w.settings=next;state.settings=next;
      await db.saveSettings(next).catch(()=>{});
      permitLeaving();toast(t('ded.saved'));
      if(setup)location.hash='#/order/new';else viewProfiles();
    }catch{toast(departureCopy.failure);}finally{button.disabled=false;}
  };
}
function viewProfileSetup(){
  session.profileSetupSeen ||= new Set();session.profileSetupSeen.add(wid());
  setHeader(t('ded.setupTitle'),'#/orders');
  view().innerHTML=deductionSelector(true)
    +`<label class="btn block" style="margin-top:8px;text-align:center">${t('backup.restoreNewDevice')}
        <input type="file" id="setupRestore" accept="application/json,.json,.warsha" style="display:none"></label>`
    +`<p class="muted" style="font-size:12px;margin:4px 4px 0">${t('backup.restoreNewDeviceNote')}</p>`
    +`<a class="btn block" id="setupLater" href="#/order/new" style="margin-top:8px">${t('ded.later')}</a>`;
  bindDeductionPreferences(view(),true);
  // «اختار بعدين» بيتسجّل — الشاشة ما تفتحش لوحدها تاني في كل تشغيل
  const later = $('#setupLater');
  if (later) later.onclick = () => {
    const next = { ...state.settings, profileSetupDismissed: true };
    state.settings = next;
    db.saveSettings(next).catch(() => {});
  };
  // جهاز جديد: استرجاع النسخة من الملف قبل أي إعداد — بيستبدل بيانات الورشة كلها بعد تأكيد
  const inp = $('#setupRestore');
  if (inp) inp.onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      e.target.value = '';
      if (file.size > ENCRYPTED_BACKUP_LIMIT) throw new Error(t('backup.fileSize'));
      const raw = await file.arrayBuffer();
      if (isEncryptedBackup(raw)) { encryptedBackupSheet(raw); return; }
      const obj = JSON.parse(new TextDecoder().decode(raw));
      const r = await restorePayload(obj);
      if (r.ok) { toast(t('backup.restored')); location.hash = '#/'; }
      else if (!r.canceled) toast(r.error);
    } catch (err) { toast(t('backup.unreadable')); }
  };
}
const CALC_TYPES = ['sliding', 'casement', 'door', 'sliding_door', 'kitchen', 'pivot_h', 'pivot_v', 'screen', 'fixed'];
const calcTypeLabel = (k) => (CALC_TYPES.includes(k) ? t('calc.t.' + k) : k);

// كل القطاعات اللي الورشة تقدر تحسب عليها (ألوميتال + PVC)
function calcProfiles(S) {
  const out = [];
  for (const p of profileList(S)) out.push({ id: p.id, ps: p, material: 'aluminium' });
  for (const [id, p] of Object.entries(S.materials?.pvc?.profileSystems || {})) out.push({ id, ps: { id, ...p }, material: 'pvc' });
  return out;
}

// قاعدة القطاع لفتحة وعدد درف — الرقم المسجّل بس، من غير أي اشتقاق
function calcRuleOf(ps, type, leaves) {
  const set = (ps?.rules || {})[type];
  if (!set) return null;
  return set[String(leaves)] || set.n || null;
}

const calcNeedsH1 = (rule) => ['sashW', 'sashH', 'glassW', 'glassH'].some((k) => rule?.[k]?.base === 'H1');
const mmTxt = (mm) => `${Math.round(Number(mm) * 10) / 10} ${t('calc.mm')}`;
const cmTxt = (cm) => `${Math.round(Number(cm) * 10) / 10}`;
const naHtml = () => `<b style="color:#b45309">${esc(t('calc.missing'))}</b>`;

/** حاسبة التخصيم: قطاع وفتحة ومقاس — والنتيجة بتظهر لوحدها تحت المقاس. */
function viewDeductionCompare(fromSetup = false) {
  setHeader(t('calc.title'), fromSetup ? '#/settings/profile-setup' : '#/settings/profiles');
  const S = state.settings;
  const qs = new URLSearchParams((location.hash.split('?')[1] || ''));
  const all = calcProfiles(S);
  const missing = MISSING_PROFILES.find((m) => m.id === (qs.get('m') || state.calc?.missing || '')) || null;
  const wantP = qs.get('p') || state.calc?.profile || '';
  const cur = missing ? null : (all.find((x) => x.id === wantP) || all.find((x) => Object.keys(x.ps.rules || {}).length) || all[0] || null);
  const ps = cur ? cur.ps : null;
  const types = Object.keys(ps?.rules || {}).filter((k) => Object.keys(ps.rules[k] || {}).length);
  const type = qs.get('t') || state.calc?.type || types[0] || 'sliding';
  const leafKeys = Object.keys(ps?.rules?.[type] || {});
  const leavesRaw = qs.get('n') || state.calc?.leaves || leafKeys.find((k) => k !== 'n') || leafKeys[0] || 2;
  const leaves = Number.isFinite(Number(leavesRaw)) ? Number(leavesRaw) : 2;
  const wCm = Number(qs.get('w') || state.calc?.wCm || 120);
  const hCm = Number(qs.get('h') || state.calc?.hCm || 100);
  const rule = ps ? calcRuleOf(ps, type, leaves) : null;
  const h1Cm = Number(qs.get('h1') || state.calc?.h1Cm || hCm);
  const needsH1 = calcNeedsH1(rule);
  const showSample = !!(state.calc && state.calc.sample === true) || qs.get('s') === '1';

  const profileOpts = `<optgroup label="${esc(t('calc.groupWorkshop'))}">${all.map((x) => `<option value="${esc(x.id)}" ${ps && !missing && x.id === ps.id ? 'selected' : ''}>${esc(x.ps.name)}${Object.keys(x.ps.rules || {}).length ? '' : ' — ' + esc(t('calc.noNumbers'))}</option>`).join('')}</optgroup><optgroup label="${esc(t('calc.groupMissing'))}">${MISSING_PROFILES.map((m) => `<option value="missing:${esc(m.id)}" ${missing && missing.id === m.id ? 'selected' : ''}>${esc(m.name.ar)} — ${esc(t('calc.missingSizes'))}</option>`).join('')}</optgroup>`;
  const typeOpts = types.map((k) => `<option value="${esc(k)}" ${k === type ? 'selected' : ''}>${esc(calcTypeLabel(k))}</option>`).join('') || `<option value="sliding">${esc(calcTypeLabel('sliding'))}</option>`;
  const leafOpts = (leafKeys.filter((k) => k !== 'n').map(Number).sort((a, b) => a - b)).map((n) => `<option value="${n}" ${n === leaves ? 'selected' : ''}>${n}</option>`).join('') || `<option value="${leaves}" selected>${leaves}</option>`;

  view().innerHTML = `<div class="calc">
    <label class="cl">${t('calc.profile')}</label>
    <select id="calcProfile" class="big">${profileOpts}</select>
    <div class="row" style="gap:8px">
      <div style="flex:1"><label class="cl">${t('calc.opening')}</label><select id="calcType" class="big">${typeOpts}</select></div>
      <div style="width:96px"><label class="cl">${t('calc.leaves')}</label><select id="calcLeaves" class="big">${leafOpts}</select></div>
    </div>
    <div class="row" style="gap:8px">
      <div style="flex:1"><label class="cl">${t('calc.widthCm')}</label><input id="calcW" class="big" type="text" inputmode="decimal" value="${esc(wCm)}"></div>
      <div style="flex:1"><label class="cl">${t('calc.heightCm')}</label><input id="calcH" class="big" type="text" inputmode="decimal" value="${esc(hCm)}"></div>
      ${needsH1 ? `<div style="flex:1"><label class="cl">${t('calc.h1')}</label><input id="calcH1" class="big" type="text" inputmode="decimal" value="${esc(h1Cm)}"></div>` : ''}
    </div>
    <div id="calcOut"></div>
    <button class="btn block big" id="calcSample" ${!ps || missing ? 'disabled' : ''}>${t('calc.sample')}</button>
    ${kitchenSection()}
  </div>`;

  const root = view();
  const readNums = () => {
    const w = Number(String($('#calcW', root).value).replace(',', '.'));
    const h = Number(String($('#calcH', root).value).replace(',', '.'));
    const h1el = $('#calcH1', root);
    const h1 = h1el ? Number(String(h1el.value).replace(',', '.')) : h;
    return { w, h, h1: h1 > 0 ? h1 : h };
  };
  const paint = () => {
    const { w, h, h1 } = readNums();
    $('#calcOut', root).innerHTML = missing ? missingHtml(missing) : calcResultHtml({ ps, type, leaves, wCm: w, hCm: h, h1Cm: h1, rule, showSample });
  };
  const go = (patch) => {
    const { w, h, h1 } = readNums();
    state.calc = { profile: ps ? ps.id : '', type, leaves, wCm: w, hCm: h, h1Cm: h1, missing: missing ? missing.id : '', sample: showSample, ...patch };
    if (String(location.hash).includes('?')) { history.replaceState(history.state, '', '#/settings/deduction-compare'); renderedHash = location.hash; }
    viewDeductionCompare(fromSetup);
  };
  const on = (sel, ev, fn) => { const el = $(sel, root); if (el) el[ev] = fn; };
  on('#calcProfile', 'onchange', (e) => {
    const v = e.target.value;
    if (v.startsWith('missing:')) go({ missing: v.slice(8), profile: '' });
    else go({ profile: v, missing: '' });
  });
  on('#calcType', 'onchange', (e) => {
    const v = e.target.value;
    const ks = Object.keys(ps?.rules?.[v] || {}).filter((k) => k !== 'n').map(Number).sort((a, b) => a - b);
    go({ type: v, leaves: ks[0] || 2 });
  });
  on('#calcLeaves', 'onchange', (e) => go({ leaves: Number(e.target.value) || 2 }));
  ['#calcW', '#calcH', '#calcH1'].forEach((sel) => on(sel, 'oninput', paint));
  on('#calcSample', 'onclick', () => go({ sample: true }));
  bindKitchen(root);
  on('#calcAddMissing', 'onclick', async () => {
    const entry = NEW_PROFILES.find((x) => x.key === missing.id);
    if (!entry) { toast(t('calc.cardNotReady')); return; }
    state.settings = addProfile(state.settings, entry);
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast(t('calc.cardAdded'));
    go({ missing: '', profile: entry.key, sample: false });
  });
  paint();
}

/** صف نتيجة: العنوان شمال والرقم كبير يمين. */
function calcRowHtml(label, cm) {
  return `<div class="cres"><span>${esc(label)}</span><b>${cm == null ? naHtml() : `${esc(cmTxt(cm))} ${t('unit.cm')}`}</b></div>`;
}

/** نتيجة التخصيم لشباك واحد — بتتحسب على طول، من غير زرار. */
function calcResultHtml({ ps, type, leaves, wCm, hCm, h1Cm, rule, showSample }) {
  const vars = { W: wCm, H: hCm, H1: h1Cm };
  const safe = (spec) => { try { const v = evalLen(spec, vars, leaves); return Number.isFinite(v) ? v : null; } catch (e) { return null; } };
  const sashW = rule ? safe(rule.sashW) : null;
  const sashH = rule ? safe(rule.sashH) : null;
  const glassW = rule ? safe(rule.glassW) : null;
  const glassH = rule ? safe(rule.glassH) : null;
  const refEntry = ps ? deductionFor(ps, type) : null;
  const ref = refEntry ? calcRow(refEntry.id, leaves, wCm * 10, hCm * 10, { H1: h1Cm * 10 }) : null;
  const cuts = refEntry ? cutListFor(refEntry.id, leaves, wCm * 10, hCm * 10, { H1: h1Cm * 10 }) : [];
  const src = rule?.source || (ps?.source === 'published' ? 'official' : null);
  const srcMeta = src ? SOURCES[src] : null;
  const diffs = [];
  const cmp = (label, mineCm, refMm) => {
    if (mineCm == null || refMm == null) return;
    const mine = Math.round(mineCm * 100) / 10;
    const d = Math.round((mine - refMm) * 10) / 10;
    if (Math.abs(d) >= 1) diffs.push({ label, mine, ref: refMm, diff: d });
  };
  if (ref) { cmp(t('calc.sashW'), sashW, ref.sashW); cmp(t('calc.sashH'), sashH, ref.sashH); cmp(t('calc.glassW'), glassW, ref.glassW); cmp(t('calc.glassH'), glassH, ref.glassH); }
  const cutRow = (c) => `<tr><td><bdi dir="ltr">${esc(c.code)}</bdi></td><td>${esc(c.role)}</td><td>${c.lengthMm == null ? '—' : esc(c.heightMm == null ? mmTxt(c.lengthMm) : `${cmTxt(c.lengthMm / 10)} × ${cmTxt(c.heightMm / 10)}`)}</td><td>${c.qty == null ? '—' : esc(c.qty)}</td></tr>`;
  const cutTable = cuts.length ? `<table class="calc-cut"><thead><tr><th>${t('calc.cutCode')}</th><th>${t('calc.cutPart')}</th><th>${t('calc.cutLength')}</th><th>${t('calc.cutQty')}</th></tr></thead><tbody>${cuts.map(cutRow).join('')}</tbody></table>` : '';
  const out = `<div class="card" style="margin-top:10px">
    ${rule ? `${calcRowHtml(t('calc.sashW'), sashW)}${calcRowHtml(t('calc.sashH'), sashH)}${calcRowHtml(t('calc.glassW'), glassW)}${calcRowHtml(t('calc.glassH'), glassH)}` : `<p class="note">${esc(t('calc.noRule'))}</p>`}
    ${src && src !== 'official' ? `<p class="note">${esc(WORKSHOP_WARNING)}</p>` : ''}
    ${srcMeta ? `<p class="muted" style="font-size:12px;margin:2px 0">${esc(srcMeta.label)}${rule?.sourceLabel ? ' · ' + esc(rule.sourceLabel) : ''}</p>` : ''}
    ${(ref && ref.source && rule?.source && ref.source !== rule.source) ? `<p class="note" style="font-size:12px">${esc(t('calc.sourceMismatch', { mine: (SOURCES[rule.source] || {}).label || rule.source, ref: (SOURCES[ref.source] || {}).label || ref.source }))}</p>` : ''}
    ${diffs.length ? `<p class="note" style="margin-top:6px">${esc(t('calc.diffLine', { list: diffs.map((d) => `${d.label} ${mmTxt(d.mine)}/${mmTxt(d.ref)}`).join(' · ') }))}</p>` : ''}
    ${cutTable}
  </div>`;
  const sample = (showSample && ps) ? `<div class="card doc-print" id="calcSampleCard" style="margin-top:10px">
    <h2>${t('calc.sampleTitle')}</h2>
    <div class="cres"><span>${t('calc.profile')}</span><b>${esc(ps.name)}</b></div>
    <div class="cres"><span>${t('calc.size')}</span><b>${esc(cmTxt(wCm))} × ${esc(cmTxt(hCm))} ${t('unit.cm')}</b></div>
    ${calcRowHtml(t('calc.sashW'), sashW)}${calcRowHtml(t('calc.sashH'), sashH)}${calcRowHtml(t('calc.glassW'), glassW)}${calcRowHtml(t('calc.glassH'), glassH)}
    ${cutTable}
    <p class="note">${esc(SAMPLE_NOTE)}</p>
    <div class="row no-print" style="gap:8px">
      <button class="btn primary big" id="calcPrint" style="flex:1">${t('calc.print')}</button>
      <button class="btn big" id="calcCloseSample" style="flex:1">${t('calc.close')}</button>
    </div>
  </div>` : '';
  setTimeout(() => {
    const pr = $('#calcPrint');
    if (pr) pr.onclick = () => window.print();
    const cl = $('#calcCloseSample');
    if (cl) cl.onclick = () => { state.calc = { ...(state.calc || {}), sample: false }; if (String(location.hash).includes('?')) history.replaceState(history.state, '', '#/settings/deduction-compare'); viewDeductionCompare(); };
  }, 0);
  return out + sample;
}

/** قطاع لسه مالهوش أرقام: خانة فاضية ومكتوب جنبها المطلوب. */
function missingHtml(m) {
  return `<div class="card" style="margin-top:10px">
    <h2>${esc(m.name.ar)}</h2>
    <p class="note">${esc(t('calc.missingFill'))}</p>
    ${m.openings ? `<div class="cres"><span>${esc(t('calc.openings'))}</span><b>${esc(m.openings)}</b></div>` : ''}
    ${m.frameWidthMm ? `<div class="cres"><span>${esc(t('calc.frameWidthW'))}</span><b>${esc(m.frameWidthMm)} ${t('calc.mm')}</b></div>` : ''}
    <button class="btn primary block big" id="calcAddMissing">${t('calc.addEmptyCard')}</button>
  </div>`;
}

// ===== المطابخ =====
// ثوابت الورشة بتتحفظ على الجهاز. أي ثابت فاضي = مفيش حساب — مفيش رقم افتراضي.
function kitchenSection() {
  const k = state.settings.kitchenCalc || {};
  const unit = k.unit || 'base';
  const joint = k.joint === 'straight' ? 'straight' : '45';
  return `<div class="card" id="kitchenCard" style="margin-top:10px">
    <h2>${t('kit.title')}</h2>
    <label class="cl">${t('kit.unit')}</label>
    <select id="kUnit" class="big">${KITCHEN_UNITS.map((u) => `<option value="${esc(u.key)}" ${unit === u.key ? 'selected' : ''}>${esc(t('kit.u.' + u.key))}</option>`).join('')}</select>
    <div class="row" style="gap:8px">
      <div style="flex:1"><label class="cl">${t('kit.widthCm')}</label><input id="kW" class="big" type="text" inputmode="decimal" value="${esc(k.wCm || 80)}"></div>
      <div style="flex:1"><label class="cl">${t('kit.heightCm')}</label><input id="kH" class="big" type="text" inputmode="decimal" value="${esc(k.hCm || 80)}"></div>
      <div style="flex:1"><label class="cl">${t('kit.depthCm')}</label><input id="kD" class="big" type="text" inputmode="decimal" value="${esc(k.dCm || 55)}"></div>
    </div>
    <div class="row" style="gap:8px">
      ${unit === 'corner' ? `<div style="flex:1"><label class="cl">${t('kit.w2Cm')}</label><input id="kW2" class="big" type="text" inputmode="decimal" value="${esc(k.w2Cm || '')}"></div>` : ''}
      ${unit === 'drawer' ? `<div style="flex:1"><label class="cl">${t('kit.drawers')}</label><input id="kN" class="big" type="text" inputmode="decimal" value="${esc(k.drawers || 3)}"></div>` : ''}
      <div style="flex:1"><label class="cl">${t('kit.joint')}</label><select id="kJoint" class="big"><option value="45" ${joint === '45' ? 'selected' : ''}>${t('kit.joint45')}</option><option value="straight" ${joint === 'straight' ? 'selected' : ''}>${t('kit.jointStraight')}</option></select></div>
    </div>
    <div class="row" style="gap:8px;flex-wrap:wrap">
      ${KITCHEN_CONSTS.map((c) => `<div style="flex:1 1 44%;min-width:150px"><label class="cl">${esc(t('kit.c.' + c.key))}</label><input data-kconst="${esc(c.key)}" class="big" type="text" inputmode="decimal" value="${k[c.key] != null && Number(k[c.key]) > 0 ? esc(k[c.key]) : ''}" placeholder="${t('calc.mm')}"></div>`).join('')}
    </div>
    <div id="kOut"></div>
  </div>`;
}

function bindKitchen(root) {
  const card = $('#kitchenCard', root);
  if (!card) return;
  const saveK = async () => {
    state.settings.kitchenCalc = { ...(state.settings.kitchenCalc || {}) };
    await saveWorkshop();
    await db.saveSettings(state.settings);
  };
  const numOf = (sel) => {
    const el = $(sel, card);
    return el ? Number(String(el.value).replace(',', '.')) : NaN;
  };
  const paint = () => {
    const k = state.settings.kitchenCalc || {};
    const consts = Object.fromEntries(KITCHEN_CONSTS.map((c) => [c.key, Number(k[c.key]) || 0]));
    const input = { unit: $('#kUnit', card).value, wCm: numOf('#kW'), hCm: numOf('#kH'), dCm: numOf('#kD'), w2Cm: numOf('#kW2'), drawers: numOf('#kN'), joint: $('#kJoint', card).value };
    const out = $('#kOut', card);
    const r = calcKitchen(input, consts);
    if (!r.ok) {
      out.innerHTML = `<p class="note">${esc(t('kit.needConsts'))}${r.missing && r.missing.length ? ` — ${esc(r.missing.map((m) => t('kit.c.' + m)).join(' · '))}` : ''}</p>`;
      return;
    }
    const legs = r.legs.map((lg) => `<div>
      ${lg.name ? `<p class="muted" style="margin:8px 0 2px">${esc(lg.name === 'A' ? t('kit.legA') : t('kit.legB'))} ${esc(cmTxt(lg.w))} × ${esc(cmTxt(lg.h))}</p>` : ''}
      <div class="cres"><span>${t('kit.carcass')}</span><b>${esc(cmTxt(lg.out.vertical.length))} ${t('unit.cm')} × ${lg.out.vertical.count}</b></div>
      <div class="cres"><span>${t('kit.rail')}</span><b>${esc(cmTxt(lg.out.horizontal.length))} ${t('unit.cm')} × ${lg.out.horizontal.count}</b></div>
      <div class="cres"><span>${t('kit.filler')}</span><b>${esc(cmTxt(lg.out.filler.w))} × ${esc(cmTxt(lg.out.filler.h))}</b></div>
      <div class="cres"><span>${t('kit.glass')}</span><b>${esc(cmTxt(lg.out.glass.w))} × ${esc(cmTxt(lg.out.glass.h))}</b></div>
      <div class="cres"><span>${t('kit.door')}</span><b>${esc(cmTxt(lg.out.door.w))} × ${esc(cmTxt(lg.out.door.h))}${lg.out.door.count > 1 ? ' × ' + lg.out.door.count : ''}</b></div>
    </div>`).join('');
    out.innerHTML = `<div style="margin-top:8px">${legs}<p class="muted" style="font-size:12px">${esc(r.note)}</p></div>`;
  };
  const bindSave = (sel, key, cast) => {
    const el = $(sel, card);
    if (!el) return;
    el.onchange = async () => {
      state.settings.kitchenCalc = { ...(state.settings.kitchenCalc || {}), [key]: cast(el.value) };
      await saveK();
      if (key === 'unit') { state.calc = { ...(state.calc || {}) }; viewDeductionCompare(); return; }
      paint();
    };
  };
  bindSave('#kUnit', 'unit', String);
  bindSave('#kJoint', 'joint', String);
  bindSave('#kW', 'wCm', Number);
  bindSave('#kH', 'hCm', Number);
  bindSave('#kD', 'dCm', Number);
  bindSave('#kW2', 'w2Cm', Number);
  bindSave('#kN', 'drawers', Number);
  card.querySelectorAll('[data-kconst]').forEach((el) => {
    el.oninput = () => {
      const v = Number(String(el.value).replace(',', '.'));
      state.settings.kitchenCalc = { ...(state.settings.kitchenCalc || {}), [el.dataset.kconst]: v > 0 ? v : null };
      paint();
    };
    el.onchange = saveK;
  });
  ['#kW', '#kH', '#kD', '#kW2', '#kN'].forEach((sel) => { const el = $(sel, card); if (el) el.oninput = paint; });
  paint();
}

function viewProfiles() {
  const list = [...profileList(state.settings),...Object.entries(state.settings.materials?.pvc?.profileSystems||{}).filter(([id])=>id.startsWith('katra_')&&!state.settings.profileSystems[id]).map(([id,p])=>({...p,id}))];
  setHeader('القطاعات والتخصيم', '#/settings');
  // إشعار الدمج الظاهر: «مكسم» بقى Maxim، وعدد المستندات القديمة اللي لسه باسمه
  const mergeRefs = countRefs({ orders: state.orders || [], deliveries: state.deliveries || [], issues: state.issues || [], offcuts: state.offcuts || [], returns: state.returns || [], adjustments: state.adjustments || [] });
  const mergeTotal = movedTotal(mergeRefs);
  const mergedLine = mergeTotal
    ? `<div class="card" style="border-color:#cfe0dc;background:#f4faf8"><p class="muted" style="margin:0">${t('merge.note', { n: arDigits(mergeTotal) })}</p></div>`
    : '';
  view().innerHTML = `
    ${mergedLine}
    ${deductionSelector()}
    <p class="note" style="margin:0 4px 10px">أي قطاع بيتضاف من هنا أو بلزق قايمة أسعار، وبيدخل التخصيم وتقرير المواد على طول.</p>
    ${list.map((ps) => `<a class="card" href="#/settings/profile/${esc(ps.id)}" style="display:block;margin-bottom:8px;text-decoration:none;color:inherit">
      <div class="prow">
        ${profileSvg(ps, 40)}
        <div class="pinfo">
          <div class="pname">${esc(ps.name)}</div>
          <div class="muted">${esc(materialName(ps.material || 'aluminium'))}${ps.code ? ' · كود ' + esc(ps.code) : ' · كود مش متسجل'}${ps.widthMm ? ' · ' + ps.widthMm + ' مم' : ''}${ps.verified === false ? ' · <b style="color:#b45309">تقدير</b>' : ''}</div>
        </div>
        <div class="pamt">${pnum(ps.pricePerM) > 0 ? egp(ps.pricePerM) + '/م' : (pnum(ps.pricePerKg) > 0 ? egp(ps.pricePerKg) + '/كجم' : 'مش متسجل')}
          <div class="muted" style="font-size:11px;font-weight:400">${esc(priceSourceLabel(ps))}${ps.priceAsOf ? ' · ' + esc(arDate(ps.priceAsOf)) : ''}</div>
        </div>
      </div></a>`).join('')}
    <div class="card">
      <h2>${t('cost2.title')}</h2>
      <p class="muted" style="margin:0 4px 8px">${t('cost2.openNote')}</p>
      <a class="btn block" href="#/settings/costs">${t('cost2.open')}</a>
    </div>
    <div class="card">
      <h2>${t('laser.title')}</h2>
      <p class="muted" style="margin:0 4px 8px">${bluetoothSupported() ? t('laser.supported') : t('laser.unsupported')}</p>
      <p class="muted" style="margin:0 4px 8px;font-size:12px">${t('laser.androidOnly')}</p>
      ${LASER_PROFILES.map((p) => `<div class="sum"><span>${esc(p.brand)}${p.models && p.models[0] !== '—' ? ' · ' + esc(p.models.join(' / ')) : ''}</span><span class="muted" style="font-size:11px">${p.status === LASER_STATUS.needsDevice ? t('laser.needsDevice') : t('laser.ready')}</span></div>`).join('')}
      <p class="muted" style="margin:8px 4px 0;font-size:11px">${t('laser.manual')}</p>
    </div>
    <div class="card">
      <h2>${t('tax.title')}</h2>
      <p class="muted" style="margin:0 4px 8px">${t('tax.openNote')}</p>
      <a class="btn block" href="#/settings/tax">${t('tax.open')}</a>
    </div>
    <div class="card">
      <h2>${t('cat.openTitle')}</h2>
      <p class="muted" style="margin:0 4px 8px">${t('cat.openNote')}</p>
      <a class="btn block" href="#/settings/catalog">${t('cat.open')}</a>
    </div>
    <div class="card">
      <h2>قطاع جديد</h2>
      <div class="field"><label>الاسم</label><input id="pName" placeholder="مثال: مكسم"></div>
      <div class="row">
        <div style="flex:1"><label>الكود</label><input id="pCode" placeholder="9642"></div>
        <div style="flex:1"><label>الخامة</label><select id="pMat">${MATERIAL_KINDS.map((m) => `<option value="${m.key}">${esc(m.name)}</option>`).join('')}</select></div>
      </div>
      <div class="row">
        <div style="flex:1"><label>عرض القطاع مم</label><input id="pWidth" type="text" inputmode="decimal"></div>
        <div style="flex:1"><label>سعر المتر</label><input id="pPerM" type="text" inputmode="decimal" placeholder="فاضي = مش متسجل"></div>
      </div>
      <div class="row">
        <div style="flex:1"><label>وزن المتر كجم</label><input id="pWeight" type="text" inputmode="decimal"></div>
        <div style="flex:1"><label>طول العود مم</label><input id="pBar" type="text" inputmode="decimal" placeholder="مثلاً ٦٠٠٠"></div>
      </div>
      <button class="btn block" id="addProfile" style="margin-top:10px">+ إضافة قطاع</button>
    </div>
    <div class="card">
      <h2>كتالوجي على تليفون تاني</h2>
      <p class="muted" style="margin:0 4px 8px">كتالوج البرنامج بييجي مع كل تحديث لوحده. اللي بتضيفه أو تعدّله انت بيتصدّر هنا وينزل على أي تليفون.</p>
      <div class="row" style="gap:8px">
        <button class="btn" id="catExport" style="flex:1">صدّر كتالوجي</button>
        <button class="btn" id="catExportAll" style="flex:1">صدّر الكل</button>
      </div>
      <div class="field" style="margin-top:10px"><label>استيراد ملف كتالوج</label><input type="file" id="catFile" accept=".json,application/json"></div>
      <div id="catOut" class="muted" style="margin-top:8px"></div>
    </div>
    <div class="card">
      <h2>لزق قايمة أسعار</h2>
      <p class="muted">كل سطر قطاع. لو فيه عناوين (كود، اسم، عرض، سعر المتر، وزن المتر، طول العود) البرنامج بيفهم ترتيبها، ومن غير عناوين الترتيب: كود، اسم، عرض، سعر المتر، وزن المتر، طول العود.</p>
      <textarea id="importText" rows="6" style="width:100%" placeholder="9642	PS صغير	40	145	1.1	6000"></textarea>
      <button class="btn block" id="doImport" style="margin-top:10px">استورد القايمة</button>
      <div id="importOut" class="muted" style="margin-top:8px"></div>
    </div>
    <div style="height:12px"></div>`;

  const root = view();
  const save = async () => { await saveWorkshop(); await db.saveSettings(state.settings); };
  bindDeductionPreferences(root);
  $('#addProfile', root).onclick = async () => {
    const name = ($('#pName', root).value || '').trim();
    if (!name) { toast('اسم القطاع مطلوب'); return; }
    const ps = newProfile({
      name, code: $('#pCode', root).value, material: $('#pMat', root).value,
      widthMm: $('#pWidth', root).value, pricePerM: $('#pPerM', root).value,
      weightPerM: $('#pWeight', root).value, barLengthMm: $('#pBar', root).value
    });
    state.settings.profileSystems[ps.id] = ps;
    await save();
    toast('اتضاف: ' + ps.name);
    viewProfiles();
  };
  const downloadCatalog = (all) => {
    const data = exportCatalog(state.settings, { all });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `كتالوج-${(state.settings.workshopName || 'ورشة').replace(/\s+/g, '-')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast(`اتصدّر ${data.profiles.length} قطاع`);
  };
  $('#catExport', root).onclick = () => downloadCatalog(false);
  $('#catExportAll', root).onclick = () => downloadCatalog(true);
  $('#catFile', root).onchange = async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const text = await file.text();
    const res = parseCatalog(text);
    if (!res.ok) { $('#catOut', root).textContent = res.errors.join(' · ') || 'الملف مش مقروء'; return; }
    const plan = planImport(state.settings, res.catalog);
    const lines = [
      `${plan.added.length} قطاع جديد، ${plan.updated.length} هيتحدّث، ${plan.same.length} زي ما هو`,
      ...plan.priceChanges.slice(0, 8).map((c) => `سعر ${c.name}: ${egp(c.from)} → ${egp(c.to)}`)
    ];
    if (plan.priceChanges.length > 8) lines.push(`و${plan.priceChanges.length - 8} تغيير سعر كمان`);
    const box = $('#catOut', root);
    box.innerHTML = `${lines.map((l) => `<div>${esc(l)}</div>`).join('')}
      <button class="btn primary block" id="catApply" style="margin-top:8px">استورد ${plan.added.length + plan.updated.length} قطاع</button>
      <button class="btn block" id="catSkip" style="margin-top:6px">استورد الجديد بس (من غير تغيير أسعار)</button>`;
    const run = async (skip) => {
      const done = applyImport(state.settings, res.catalog, { skipUpdates: skip });
      await saveWorkshop();
      await db.saveSettings(state.settings);
      toast(`اتاستورد: ${done.added.length} جديد${skip ? '' : ' و' + done.updated.length + ' تحديث'}`);
      viewProfiles();
    };
    $('#catApply', root).onclick = () => run(false);
    $('#catSkip', root).onclick = () => run(true);
  };
  $('#doImport', root).onclick = async () => {
    const res = parsePriceList($('#importText', root).value);
    if (!res.profiles.length) {
      $('#importOut', root).textContent = res.errors.length ? res.errors.join(' · ') : 'مفيش سطور تتحوّل لقطاعات';
      return;
    }
    let added = 0;
    for (const ps of res.profiles) {
      const exists = profileList(state.settings).find((p) => (ps.code && p.code === ps.code) || p.name === ps.name);
      if (exists) { Object.assign(state.settings.profileSystems[exists.id], ps, { id: exists.id }); }
      else { state.settings.profileSystems[ps.id] = ps; added++; }
    }
    await save();
    $('#importOut', root).textContent = `اتضاف ${added} قطاع، واتحدّث ${res.profiles.length - added}${res.errors.length ? ' · ' + res.errors.join(' · ') : ''}`;
    toast('الكتالوج اتحدّث');
  };
  // كارت أنظمة السوق اللي لسه مش مضافة
  if (!view().querySelector('#newProfCard')) {
    view().insertAdjacentHTML('beforeend', newProfilesCard());
    bindNewProfiles();
  }
}

function viewProfileEdit(id) {
  const id0 = id;
  const ps = state.settings.materials?.pvc?.profileSystems?.[id] || state.settings.profileSystems?.[id];
  if (!ps) { location.hash = '#/settings/profiles'; return; }
  setHeader(ps.name, '#/settings/profiles');
  const w = ps.weights || {};
  const lib = deductionFor(ps, (ps.suits || [])[0]);
  const sysEntries = ps.deductionId ? bySystem(ps.deductionId) : [];
  const typeName = (t) => ((state.settings.systems || {})[t] || DEFAULT_SETTINGS.systems[t] || {}).name || t;
  const RULE_TARGETS = [['sashW', 'عرض الضرفة'], ['sashH', 'ارتفاع الضرفة'], ['glassW', 'عرض الزجاج'], ['glassH', 'ارتفاع الزجاج']];
  const BASE_OPTS = [['W', 'العرض'], ['H', 'الارتفاع'], ['sashW', 'عرض الضرفة'], ['sashH', 'ارتفاع الضرفة'], ['H1','H1']];
  const mmOf = (cm) => (cm == null || cm === '' ? '' : Math.round(Number(cm) * 100) / 10);
  // كل مجموعة تخصيم (نوع + عدد درف) بتظهر بأرقامها بالمليمتر، وأي تعديل بيسجّل مصدره «مخصص للورشة»
  const ruleBox = (kind, lk, r) => `<div style="border:1px solid #e6eceb;border-radius:10px;padding:8px;margin:6px 0">
      <div class="sum"><span>${lk === 'n' ? 'كل عدد درف' : esc(String(lk)) + ' درفة'}</span>
        <span class="muted" style="font-size:12px">${esc(SOURCES[r.source] ? SOURCES[r.source].label : 'مخصص للورشة')}</span></div>
      ${RULE_TARGETS.map(([k, label]) => {
        const raw=r[k];
        const spec=raw && !raw.estimated ? raw : {};
        return `<div class="row" style="margin-bottom:6px;align-items:flex-end">
          <div style="flex:1.3"><label>${esc(label)}</label>
            <select data-rb="${esc(kind)}|${esc(String(lk))}|${k}">${BASE_OPTS.map(([b, n]) => `<option value="${b}" ${spec.base === b ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>
          <div style="width:78px"><label>إزاحة مم</label><input data-ro="${esc(kind)}|${esc(String(lk))}|${k}" type="text" inputmode="decimal" value="${esc(mmOf(spec.offset ?? (raw&&!raw.estimated?0:null)))}" placeholder="${t('ded.blank')}"></div>
          <div style="width:58px"><label>÷</label><input data-rd="${esc(kind)}|${esc(String(lk))}|${k}" type="text" inputmode="decimal" value="${spec.div ? esc(spec.div) : ''}" placeholder="—"></div>
          <div style="width:58px"><label>+قبل</label><input data-rp="${esc(kind)}|${esc(String(lk))}|${k}" type="text" inputmode="decimal" value="${spec.preAdd ? esc(mmOf(spec.preAdd)) : ''}" placeholder="—"></div>
          <div style="width:58px"><label>−بعد</label><input data-rq="${esc(kind)}|${esc(String(lk))}|${k}" type="text" inputmode="decimal" value="${spec.postAdd ? esc(mmOf(spec.postAdd)) : ''}" placeholder="—"></div>
        </div>`;
      }).join('')}
      <div class="field" style="margin-top:2px"><label>مصدر المجموعة (بيتكتب على شاشة الوحدة)</label>
        <input data-rs="${esc(kind)}|${esc(String(lk))}" value="${esc(r.sourceLabel || '')}" placeholder="مثال: كتالوج الجامبو ١٠٠ ص.١٢"></div>
    </div>`;
  const deductionCard = `
    <div class="card">
      <h2>جدول التخصيم</h2>
      ${sysEntries.length ? `
        <div class="muted" style="margin:0 4px 10px">النظام: <b>${esc(sysEntries[0].systemName || sysEntries[0].name)}</b> — الجدول بيتختار من نوع الشغل في أمر الشغل.</div>
        ${sysEntries.map((d) => `<div style="border-top:1px solid #e6eceb;padding:8px 2px">
          <div class="sum"><span>${esc(typeName(systemKeyFor(d.id)))}</span><b>${esc((SOURCES[d.source] || {}).label || '')}</b></div>
          <div class="muted" style="font-size:12px;margin-bottom:6px">${esc(d.sourceLabel || '')}</div>
          ${d.parts?.map(([code,role,formula,count])=>`<div class="sum"><span><bdi dir="ltr" data-latin>${esc(code)}</bdi> ${esc(role)}</span><span>${esc(formula)} · ${esc(count)}</span></div>`).join('')||''}
          ${tableRows(d.id).map((r) => `<div class="sum"><span>${r.leaves} درفة</span><span>درفة ${esc(r.sashW)} × ${esc(r.sashH)} · زجاج ${esc(r.glassW)} × ${esc(r.glassH)}</span></div>`).join('')}
          ${(d.notes || []).length ? `<div class="muted" style="font-size:12px;margin-top:4px">${esc(d.notes[0])}</div>` : ''}
          ${d.parts?'':`<button type="button" class="btn block" data-applyded="${esc(d.id)}" style="margin-top:8px">استخدم الجدول ده على ${esc(typeName(systemKeyFor(d.id)))}</button>`}
        </div>`).join('')}`
      : `<div class="muted" style="margin:0 4px 8px">القطاع ده مش مربوط بجدول منشور — أرقامه <b>مخصصة للورشة</b> أو عرف ورش.</div>
         <button type="button" class="btn block" id="goCalibrate" style="margin-bottom:10px">معايرة على وحدة جاهزة</button>
         <div class="field"><label>اربطه بجدول منشور</label><select id="pickDeduction">
           ${DEDUCTIONS.map((d) => `<option value="${esc(d.id)}">${esc(d.systemName || d.name)} — ${esc(typeName(systemKeyFor(d.id)))} · ${esc((SOURCES[d.source] || {}).label || '')}</option>`).join('')}
         </select></div>
         <button type="button" class="btn block" id="applyDeduction">استخدم الجدول المختار</button>`}
    </div>`;
  const ruleTypes = Object.keys(ps.rules || {});
  view().innerHTML = `
    <form id="pf">
      ${deductionCard}
      <div class="card">
        <div class="row" style="gap:10px;align-items:center;margin-bottom:10px">${profileSvg(ps, 54)}
          <div class="muted">${esc(materialName(ps.material || 'aluminium'))}</div></div>
        <div class="field"><label>الاسم</label><input name="name" value="${esc(ps.name)}"></div>
        <div class="row">
          <div style="flex:1"><label>الكود</label><input name="code" value="${esc(ps.code || '')}" placeholder="9642"></div>
          <div style="flex:1"><label>المورد</label><input name="vendor" value="${esc(ps.vendor || '')}"></div>
        </div>
        <div class="row">
          <div style="flex:1"><label>الخامة</label><select name="material">${MATERIAL_KINDS.map((m) => `<option value="${m.key}" ${(ps.material || 'aluminium') === m.key ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div>
          <div style="flex:1"><label>عرض القطاع مم</label><input name="widthMm" type="text" inputmode="decimal" value="${ps.widthMm != null ? esc(ps.widthMm) : ''}"></div>
        </div>
        <div class="row">
          <div style="flex:1"><label>سعر المتر</label><input name="pricePerM" type="text" inputmode="decimal" value="${pnum(ps.pricePerM) != null ? esc(ps.pricePerM) : ''}"></div>
          <div style="flex:1"><label>سعر الكيلو</label><input name="pricePerKg" type="text" inputmode="decimal" value="${pnum(ps.pricePerKg) != null ? esc(ps.pricePerKg) : ''}"></div>
          <div style="width:130px"><label>${t('prices.unit')}</label><select name="priceUnit">
            <option value="" ${!ps.priceUnit ? 'selected' : ''}>${t('prices.unitAuto')}</option>
            <option value="kg" ${ps.priceUnit === 'kg' ? 'selected' : ''}>${t('prices.kg')}</option>
            <option value="m" ${ps.priceUnit === 'm' ? 'selected' : ''}>${t('prices.m')}</option>
          </select></div>
        </div>
        <div class="muted" style="font-size:12px;margin:-2px 2px 8px">${t('prices.sourceLine', { s: priceSourceLabel(ps), d: ps.priceAsOf ? arDate(ps.priceAsOf) : t('prices.noDate') })}</div>
        <div class="row">
          <div style="flex:1"><label>طول العود مم</label><input name="barLengthMm" type="text" inputmode="decimal" value="${pnum(ps.barLengthMm) != null ? esc(ps.barLengthMm) : ''}" placeholder="${esc((state.settings.bar || {}).lengthMm || 6000)}"></div>
          <div style="flex:1"><label>عدد الأعواد في الحزمة</label><input name="bundleBars" type="text" inputmode="decimal" value="${pnum(ps.bundleBars) != null ? esc(ps.bundleBars) : ''}"></div>
        </div>
        <div class="field"><label>ملاحظة على القطاع</label><textarea name="note" rows="2">${esc(ps.note || '')}</textarea></div>
      </div>
      <div class="card" id="finCard">
        <h2>الألوان والإنهاءات</h2>
        <p class="muted">كل لون في القطاع ده صنف لوحده: له سعره للمتر ومخزونه. السعر صفر معناه «مش متسجل» — البرنامج مش بيخترع سعر.</p>
        <p class="muted">دوس على المربع اللي جنب اللون وحط صورته من الكاميرا أو من المعرض — الصورة بتتصغّر وبتتخزن على الجهاز، وبتظهر في اختيار اللون وفي الـ3D كخامة. من غير صورة، لون الـhex بيفضل هو اللي بيتعرض.</p>
        <div class="field" style="max-width:260px"><label>سعر الألوان السادة (للمتر)</label>
          <input id="plainPrice" type="text" inputmode="decimal" value="${plainPrice(state.settings, id) != null ? esc(plainPrice(state.settings, id)) : ''}">
        </div>
        <p class="muted" style="margin:0 4px 10px">الأبيض والأسود والرصاصي بياخدوا السعر ده. الخشبي والذهبي وأي لون خاص ليه سعره تحت.</p>
        <div id="finRows">
          ${finishesOf(state.settings, id).map((f, i) => `<div class="finrow" data-finrow="${esc(f.key)}">
            <div class="row" style="align-items:center;gap:8px">
              <button type="button" class="finphoto" data-finphoto="${esc(f.key)}" style="background:${esc(f.hex || '#f7f9f9')}" aria-label="صورة اللون">
                <img data-photo="${esc(f.photoId || '')}" alt="">
                <span class="finphotoplus" aria-hidden="true">+</span>
              </button>
              <div style="flex:2"><label${i ? ' class="sr"' : ''}>اللون</label><input data-fin="${esc(f.key)}" data-f="name" value="${esc(f.name)}"></div>
              <input type="file" accept="image/*" capture="environment" data-fincam="${esc(f.key)}" hidden>
            </div>
            <div class="row" style="margin-top:6px;align-items:flex-end">
              <div style="flex:1"><label${i ? ' class="sr"' : ''}>سعر المتر</label>${finishKind(f) === 'plain'
                ? `<div class="muted" style="padding:9px 2px;font-size:12px">سعر السادة</div>`
                : `<input data-fin="${esc(f.key)}" data-f="pricePerM2" type="text" inputmode="decimal" value="${Number(f.pricePerM2) > 0 ? esc(f.pricePerM2) : ''}">`}</div>
              <div style="width:92px"><label${i ? ' class="sr"' : ''}>مخزون (م)</label><input data-fin="${esc(f.key)}" data-f="stockM" type="text" inputmode="decimal" value="${Number(f.stockM) > 0 ? esc(f.stockM) : ''}"></div>
              ${f.photoId ? `<button type="button" class="btn" data-finphotoDel="${esc(f.key)}" style="flex:0 0 auto">شيل الصورة</button>` : ''}
              <button type="button" class="x" data-finDel="${esc(f.key)}" aria-label="مسح" style="flex:0 0 auto">✕</button>
            </div>
          </div>`).join('')}
        </div>
        <div class="row" style="margin-top:10px;align-items:flex-end">
          <div style="flex:2"><label>لون جديد</label><input id="finNew" placeholder="مثال: خشبي فاتح"></div>
          <div style="width:120px"><label>سعر المتر</label><input id="finNewPrice" type="text" inputmode="decimal"></div>
          <button type="button" class="btn" id="finAdd">إضافة</button>
        </div>
        <p class="muted" style="margin-top:8px">الأسعار والمخزون بيتحفظوا لوحدهم أول ما تخرج من الخانة.</p>
      </div>
      <div class="card">
        <h2>وزن العود لكل جزء (كجم)</h2>
        <p class="muted">الوزن بيتغير من عود للتاني، فاكتب وزن العود اللي عندك. البرنامج بيحسب كجم/متر من وزن العود ÷ طوله.</p>
        ${['frame', 'sash', 'interlock', 'kick', 'screen'].map((r) => {
          const barM = (Number(ps.barLengthMm) || 6000) / 1000;
          const bw = ps.barWeights && pnum(ps.barWeights[r]) != null ? pnum(ps.barWeights[r]) : (pnum(w[r]) != null ? Math.round(pnum(w[r]) * barM * 100) / 100 : null);
          const perM = pnum(w[r]);
          return `<div class="row" style="margin-bottom:8px;align-items:flex-end">
            <div style="flex:1"><label>${esc(roleAr(r))}</label>
              <div class="muted" style="font-size:12px">${perM != null ? esc(perM) + ' كجم/م' : 'مش متسجل'}</div></div>
            <div style="width:130px"><input name="bw_${r}" type="text" inputmode="decimal" value="${bw != null ? esc(bw) : ''}" placeholder="وزن العود كجم"></div>
          </div>`;
        }).join('')}
        <p class="muted">${ps.weightsSource === 'supplier' ? 'الأوزان دي من المورد' + (ps.weightsNote ? ' — ' + esc(ps.weightsNote) : '') : 'الأوزان دي تقدير — بتتظبط من كتالوج المورد أو بوزن عود فعلي.'}${pnum(ps.pricePerM) != null ? ' · سعر المتر متسجل، فالتكلفة بتحسب بالمتر مش بالوزن.' : ''}</p>
      </div>
      <div class="card">
        <h2>أرقام التخصيم (تعديل الورشة)</h2>
        <p class="muted">كل رقم هنا بيخص القطاع ده لوحده. أي تعديل بيمشي على أوامر الشغل الجديدة، والمصدر بيتسجّل «مخصص للورشة» لحد ما ترجّعه لجدول منشور.</p>
        ${ruleTypes.length ? ruleTypes.map((t) => `<div style="margin-bottom:12px">
          <b>${esc(typeName(t))}</b>
          ${Object.entries(ps.rules[t] || {}).map(([lk, r]) => ruleBox(t, lk, r)).join('')}
          <div class="row" style="margin-top:6px;align-items:flex-end">
            <div style="width:110px"><label>عدد درف</label><input id="newLeaves_${esc(t)}" type="text" inputmode="decimal" inputmode="numeric" placeholder="3"></div>
            <button type="button" class="btn" data-addleaves="${esc(t)}">أضف مجموعة</button>
          </div>
        </div>`).join('') : '<p class="muted">مفيش تخصيم خاص بالقطاع ده — بياخد تخصيم النوع العام، وبيتنبّه على الشاشة.</p>'}
        <button type="button" class="btn primary block" id="saveRules">حفظ أرقام التخصيم</button>
      </div>
      <button class="btn primary block" type="submit">حفظ</button>
    </form>

    <div class="card" id="calCard">
      <h2>صحّح التخصيم على وحدة عيّنة</h2>
      <p class="muted">قيس وحدة عملتها فعلًا، واكتب المقاسات الحقيقية اللي طلعت. البرنامج يحسب الإزاحة اللي تخلي التخصيم يطلع نفس المقاسات، ويحفظها في القطاع.</p>
      <div class="row">
        <div style="flex:1"><label>نوع الشغل</label><select id="calType">${Object.keys(state.settings.systems).map((k) => `<option value="${esc(k)}">${esc(state.settings.systems[k].name)}</option>`).join('')}</select></div>
        <div style="flex:1"><label>عدد الدرف</label><input id="calLeaves" type="text" inputmode="decimal" inputmode="numeric" value="2"></div>
      </div>
      <div class="row">
        <div style="flex:1"><label>عرض الفتحة سم</label><input id="calW" type="text" inputmode="decimal"></div>
        <div style="flex:1"><label>ارتفاع الفتحة سم</label><input id="calH" type="text" inputmode="decimal"></div>
      </div>
      <div class="row">
        <div style="flex:1"><label>عرض الدرفة اللي قستها</label><input id="calSashW" type="text" inputmode="decimal"></div>
        <div style="flex:1"><label>ارتفاع الدرفة</label><input id="calSashH" type="text" inputmode="decimal"></div>
      </div>
      <div class="row">
        <div style="flex:1"><label>عرض الزجاج</label><input id="calGlassW" type="text" inputmode="decimal"></div>
        <div style="flex:1"><label>ارتفاع الزجاج</label><input id="calGlassH" type="text" inputmode="decimal"></div>
      </div>
      <button class="btn block" id="calSave" style="margin-top:10px">احسب واحفظ التخصيم</button>
      <div id="calOut" class="muted" style="margin-top:8px"></div>
    </div>
    <div style="height:12px"></div>`;

  const root = view();
  $('#calSave', root).onclick = async () => {
    const type = $('#calType', root).value;
    const def = state.settings.systems[type] || {};
    const leaves = num($('#calLeaves', root).value) || 1;
    try {
      const spec = ((ps.rules || {})[type] || {})[String(leaves)] || def.leaves || {};
      const res = calibrate({
        def, spec, leaves,
        widthCm: $('#calW', root).value, heightCm: $('#calH', root).value,
        measurements: {
          sashWCm: $('#calSashW', root).value, sashHCm: $('#calSashH', root).value,
          glassWCm: $('#calGlassW', root).value, glassHCm: $('#calGlassH', root).value
        }
      });
      ps.rules = ps.rules || {};
      ps.rules[type] = ps.rules[type] || {};
      ps.rules[type][String(leaves)] = res.rules;
      ps.verified = true;
      await saveWorkshop();
      await db.saveSettings(state.settings);
      $('#calOut', root).textContent = 'اتحفظ · ' + res.notes.join(' · ') + (res.warnings.length ? ' · ' + res.warnings.join(' · ') : '');
      toast('التخصيم اتعاير');
    } catch (err) { $('#calOut', root).textContent = err.message; }
  };
  const goCal = $('#goCalibrate', root);
  if (goCal) goCal.onclick = () => {
    const card = $('#calCard', root);
    if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); card.style.outline = '2px solid #0f3d3e'; setTimeout(() => { card.style.outline = ''; }, 1800); }
  };
  // تطبيق جدول منشور على القطاع: كل عدد درف عنده بيتكتب بأرقامه ومصدره
  const applyEntry = async (id) => {
    const entry = deductionById(id);
    const sys = systemKeyFor(id);
    if (!entry || !sys || entry.parts || (ps.deductionId && ps.deductionId!==(entry.system||id))) { toast(t('ded.wrongProfile')); return; }
    if(!await confirmSheet(t('ded.confirmTable')))return;
    ps.rules = ps.rules || {};
    ps.rules[sys] = ps.rules[sys] || {};
    for (const n of Object.keys(entry.tables)) {
      const r = toRules(id, Number(n));
      if (!r) continue;
      r.source = entry.source;
      r.sourceLabel = entry.sourceLabel;
      ps.rules[sys][n] = r;
    }
    ps.deductionId = entry.system || id;
    ps.basis = entry.basis || 'frame';
    ps.frameGrowMm = entry.frameGrowMm || 0;
    ps.verified = entry.source === 'official';
    if(entry.source==='official')ps.strictDeductions=true;
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast(`اتطبق ${entry.name}`);
    viewProfileEdit(id0);
  };
  root.querySelectorAll('[data-applyded]').forEach((b) => { b.onclick = () => applyEntry(b.dataset.applyded); });
  const applyBtn = $('#applyDeduction', root);
  if (applyBtn) applyBtn.onclick = () => applyEntry($('#pickDeduction', root).value);

  // حفظ أرقام التخصيم من الشاشة: الإزاحة مكتوبة بالمليمتر وبتتحفظ بالسنتيمتر زي المحرك
  const saveRulesBtn = $('#saveRules', root);
  if (saveRulesBtn) saveRulesBtn.onclick = async () => {
    const sets = [];
    root.querySelectorAll('[data-rs]').forEach((el) => {
      const [t, lk] = el.dataset.rs.split('|');
      const oldSet = ((ps.rules || {})[t] || {})[lk] || {};
      const spec = {};
      for (const k of ['sashW', 'sashH', 'glassW', 'glassH']) {
        const b = root.querySelector(`[data-rb="${t}|${lk}|${k}"]`);
        const o = root.querySelector(`[data-ro="${t}|${lk}|${k}"]`);
        const d = root.querySelector(`[data-rd="${t}|${lk}|${k}"]`);
        const pr = root.querySelector(`[data-rp="${t}|${lk}|${k}"]`);
        const q = root.querySelector(`[data-rq="${t}|${lk}|${k}"]`);
        if (!b || !o) continue;
        const off = pnum(o.value);
        const div = d && d.value !== '' ? (d.value === 'leaves' ? 'leaves' : pnum(d.value)) : null;
        const pre = pr && pr.value !== '' ? pnum(pr.value) : null;
        const post = q && q.value !== '' ? pnum(q.value) : null;
        if (off == null && !div && !pre && !post) continue;
        spec[k] = {
          base: b.value, offset: (off || 0) / 10,
          ...(div ? { div } : {}), ...(pre ? { preAdd: pre / 10 } : {}), ...(post ? { postAdd: post / 10 } : {}),
          ...(oldSet[k] && oldSet[k].perJoint ? {perJoint:oldSet[k].perJoint} : {}),
          ...(oldSet[k] && oldSet[k].addPerLeaf ? {addPerLeaf:oldSet[k].addPerLeaf} : {})
        };
      }
      sets.push([t, lk, spec, el.value.trim(), oldSet]);
    });
    if (!sets.length) { toast('مفيش أرقام تتحفظ'); return; }
    for (const [t, lk, spec, label, oldSet] of sets) {
      ps.rules[t] = ps.rules[t] || {};
      const sameLabel = label && label === oldSet.sourceLabel && ['sashW','sashH','glassW','glassH'].every(k=>{const a=spec[k],b=oldSet[k];return !a&&!b || a&&b&&a.base===b.base&&(a.offset||0)===(b.offset||0)&&(a.div||1)===(b.div||1)&&(a.preAdd||0)===(b.preAdd||0)&&(a.postAdd||0)===(b.postAdd||0);});
      ps.rules[t][lk] = {
        ...spec,
        source: sameLabel && oldSet.source ? oldSet.source : 'workshop',
        sourceLabel:sameLabel?label:((label && label!==oldSet.sourceLabel)?label:'عرف ورش — من أرقام الورشة'),
        ...(oldSet.glassNote && !sameLabel ? { glassNote: oldSet.glassNote } : {})
      };
    }
    touchProfile(ps);
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast('اتحفظت أرقام التخصيم');
    viewProfileEdit(id);
  };

  // مجموعة تخصيم جديدة لعدد درف مش مسجّل: بتتنسخ من أول مجموعة وتتعدّل
  root.querySelectorAll('[data-addleaves]').forEach((b) => {
    b.onclick = async () => {
      const tot = b.dataset.addleaves;
      const box = root.querySelector('#newLeaves_' + tot);
      const n = String(Math.round(num(box && box.value)));
      if (!(Number(n) > 0)) { toast('اكتب عدد الدرف'); return; }
      const byLeaves = (ps.rules || {})[tot] || {};
      if (byLeaves[n]) {toast(t('ded.existing'));return;}
      const first={};
      ps.rules[tot] = byLeaves;
      ps.rules[tot][n] = { ...JSON.parse(JSON.stringify(first)), source: 'workshop', sourceLabel: 'مخصص للورشة' };
      await saveWorkshop();
      await db.saveSettings(state.settings);
      viewProfileEdit(id);
    };
  });
  // الألوان والإنهاءات: بتتحفظ أول ما تخرج من الخانة، من غير ما تحتاج زرار حفظ
  const saveFin = async () => { touchProfile(ps); await saveWorkshop(); await db.saveSettings(state.settings); };
  // صورة اللون: من الكاميرا أو من المعرض، بتتصغّر لـ٨٠٠px وبتتخزن على الجهاز،
  // واللون بيحتفظ بمعرّفها بس — والـhex بيفضل احتياطي لو مفيش صورة.
  root.querySelectorAll('[data-finphoto]').forEach((b) => {
    b.addEventListener('click', () => {
      const cam = root.querySelector(`[data-fincam="${b.dataset.finphoto}"]`);
      if (cam) cam.click();
    });
  });
  root.querySelectorAll('[data-fincam]').forEach((inp) => {
    inp.addEventListener('change', async () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      try {
        const id = await savePhotoFile(file, { id: mediaId('fin') });
        setFinish(state.settings, id0, inp.dataset.fincam, { photoId: id });
        await saveFin();
        toast('صورة اللون اتحفظت');
        viewProfileEdit(id0);
      } catch (err) { toast(err.message || 'الصورة مش مقبولة'); }
    });
  });
  root.querySelectorAll('[data-finphotoDel]').forEach((b) => {
    b.addEventListener('click', async () => {
      const f = finishesOf(state.settings, id0).find((x) => x.key === b.dataset.finphotoDel);
      if (!f) return;
      const old = f.photoId;
      setFinish(state.settings, id0, f.key, { photoId: '' });
      await saveFin();
      if (old) await dropPhoto(old);
      toast('اتشالت');
      viewProfileEdit(id0);
    });
  });
  hydratePhotos(root);
  root.querySelectorAll('[data-fin]').forEach((el) => {
    el.addEventListener('change', async () => {
      try {
        setFinish(state.settings, id, el.dataset.fin, { [el.dataset.f]: el.value });
        await saveFin();
        toast('اتحفظ');
      } catch (err) { toast(err.message); }
    });
  });
  root.querySelectorAll('[data-finDel]').forEach((b) => {
    b.addEventListener('click', async () => {
      if (!await confirmSheet('تشيل اللون ده من القطاع؟ الأوامر القديمة هتفضل باسمه.', { okText: 'شيله' })) return;
      removeFinish(state.settings, id, b.dataset.finDel);
      await saveFin();
      viewProfileEdit(id);
    });
  });
  const plain = $('#plainPrice', root);
  if (plain) plain.addEventListener('change', async () => {
    try { setPlainPrice(state.settings, id, plain.value); await saveFin(); toast('اتحفظ'); }
    catch (err) { toast(err.message); }
  });
  const finAdd = $('#finAdd', root);
  if (finAdd) finAdd.addEventListener('click', async () => {
    try {
      addFinish(state.settings, id, {
        name: $('#finNew', root).value,
        pricePerM2: $('#finNewPrice', root).value
      });
      await saveFin();
      viewProfileEdit(id);
    } catch (err) { toast(err.message); }
  });

  $('#pf', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    ps.name = (f.get('name') || ps.name).trim();
    ps.code = (f.get('code') || '').trim();
    ps.vendor = (f.get('vendor') || '').trim();
    ps.material = f.get('material') || 'aluminium';
    const beforeM = pnum(ps.pricePerM);
    const beforeKg = pnum(ps.pricePerKg);
    for (const k of ['widthMm', 'pricePerM', 'pricePerKg', 'barLengthMm', 'bundleBars']) {
      const v = f.get(k);
      ps[k] = v === '' || v == null ? null : pnum(v);
    }
    // الوحدة: لو اختار كيلو، سعر المتر بيتشال والعكس — عشان مايتخلطوش في التكلفة
    const unitPick = String(f.get('priceUnit') || '');
    ps.priceUnit = unitPick || '';
    if (unitPick === 'kg') ps.pricePerM = null;
    if (unitPick === 'm') ps.pricePerKg = null;
    // أي تعديل سعر بإيد مينا = أرقامه هو، وبيتسجل بتاريخه
    if (pnum(ps.pricePerM) !== beforeM || pnum(ps.pricePerKg) !== beforeKg) {
      ps.priceSource = 'workshop';
      ps.priceSourceLabel = WORKSHOP_PRICE_LABEL;
      ps.priceAsOf = todayISO();
      if (!ps.priceUnit) ps.priceUnit = pnum(ps.pricePerM) > 0 ? 'm' : 'kg';
    }
    ps.weights = ps.weights || {};
    ps.barWeights = ps.barWeights || {};
    const barM2 = (Number(ps.barLengthMm) || 6000) / 1000;
    for (const r of ['frame', 'sash', 'interlock', 'kick', 'screen']) {
      const v = f.get('bw_' + r);
      if (v === '' || v == null) { delete ps.barWeights[r]; continue; }
      ps.barWeights[r] = pnum(v);
      // كجم/متر = وزن العود ÷ طول العود بالمتر
      ps.weights[r] = Math.round((pnum(v) / barM2) * 10000) / 10000;
    }
    ps.note = String(f.get('note') || '').trim();
    if (ps.widthMm) ps.visual = { ...(ps.visual || {}), frameMm: ps.widthMm };
    touchProfile(ps);
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast('تم الحفظ');
    location.hash = '#/settings/profiles';
  });
}


// ===== ترقية الإعدادات: الجديد في النسخة بيتضاف من غير ما يمس اللي الورشة عدّلته =====
/**
 * أوزان المورد: بتتطبق مرة واحدة على PS صغير. لو الورشة سجلت أوزان مورد بنفسها، مش بنلمسها.
 * غير كده بنحط أرقام المورد ونسيب التشابك والكعب زي ما هما (تقدير).
 */
function applySupplierWeights(settings) {
  if (!settings) return false;
  settings.migrations = settings.migrations || {};
  if (settings.migrations.supplierWeightsPsSmall) return false;
  settings.migrations.supplierWeightsPsSmall = 1;
  const ps = (settings.profileSystems || {}).ps_small;
  const def = ((DEFAULT_SETTINGS.profileSystems || {}).ps_small) || {};
  if (!ps || !def.weights) return true;
  if (ps.weightsSource === 'supplier') return true;
  ps.barWeights = { ...(ps.barWeights || {}), ...(def.barWeights || {}) };
  if (!ps.barLengthMm) ps.barLengthMm = def.barLengthMm;
  const barM = (Number(ps.barLengthMm) || 6000) / 1000;
  for (const [role, kg] of Object.entries(ps.barWeights)) {
    if (Number(kg) > 0 && barM > 0) ps.weights = { ...(ps.weights || {}), [role]: Math.round((Number(kg) / barM) * 10000) / 10000 };
  }
  ps.weightsSource = 'supplier';
  ps.weightsNote = def.weightsNote;
  if (!ps.note) ps.note = def.note;
  return true;
}

/**
 * أسعار إكسسوار المورد (١١ ديسمبر): بتتطبق مرة واحدة.
 * بتحدّث السعر لو الورشة ما غيّرتوش، وبتضيف الأصناف الجديدة، ومش بتلمس أي صنف عدّلته الورشة.
 */
function applySupplierAccessories(settings) {
  if (!settings) return false;
  settings.migrations = settings.migrations || {};
  if (settings.migrations.supplierAccessories) return false;
  settings.migrations.supplierAccessories = 1;
  const acc = settings.accessories || (settings.accessories = {});
  const supplier = [
    ['عجل', 'عجل', 'قطعة', 95, 70],
    ['سبالونة_جرار', 'سبالونة جرار', 'قطعة', 145, null],
    ['سكاك', 'سكاك', 'قطعة', 75, null],
    ['سبالونة_مفصلي', 'سبالونة مفصلي', 'قطعة', 55, null],
    ['عصفورة', 'عصفورة', 'قطعة', 60, null],
    ['كالون_اشارة', 'كالون إشارة', 'قطعة', 450, null]
  ];
  for (const [key, name, unit, price, oldPrice] of supplier) {
    const cur = acc[key];
    if (!cur) { acc[key] = { name, unit, price }; continue; }
    if (cur.price === oldPrice || cur.price == null) cur.price = price;
  }
  // الكاوتش بقى بالكيلو
  const rubber = acc.كاوتش;
  if (rubber && (rubber.price === 25 || rubber.price == null) && (rubber.unit === 'متر' || !rubber.unit)) {
    rubber.unit = 'كجم';
    rubber.price = 130;
  }
  return true;
}

/** تصحيح الأوزان: الأرقام اللي جت من المورد أوزان عود (٦ م) مش أوزان متر. بتتحول مرة واحدة. */
function applyBarWeights(settings) {
  if (!settings) return false;
  settings.migrations = settings.migrations || {};
  if (settings.migrations.barWeights) return false;
  settings.migrations.barWeights = 1;
  const ps = (settings.profileSystems || {}).ps_small;
  const def = ((DEFAULT_SETTINGS.profileSystems || {}).ps_small) || {};
  if (!ps || !def.barWeights) return true;
  ps.barWeights = { ...(ps.barWeights || {}), ...def.barWeights };
  if (!ps.barLengthMm) ps.barLengthMm = def.barLengthMm || 6000;
  const barM = (Number(ps.barLengthMm) || 6000) / 1000;
  ps.weights = ps.weights || {};
  for (const [role, kg] of Object.entries(ps.barWeights)) {
    if (Number(kg) > 0) ps.weights[role] = Math.round((Number(kg) / barM) * 10000) / 10000;
  }
  ps.weightsSource = 'supplier';
  ps.weightsNote = def.weightsNote;
  return true;
}

/** قاعدة مينا للجرار: عرض الضرفة = (العرض ÷ ٢) − ٦ مم — بتتطبق مرة واحدة على PS صغير. */
function applyMenaSashRule(settings) {
  if (!settings) return false;
  settings.migrations = settings.migrations || {};
  if (settings.migrations.menaSash) return false;
  settings.migrations.menaSash = 1;
  const ps = (settings.profileSystems || {}).ps_small;
  if (!ps || !ps.rules) return true;
  const def = ((DEFAULT_SETTINGS.profileSystems || {}).ps_small || {}).rules || {};
  for (const [type, byLeaves] of Object.entries(def)) {
    ps.rules[type] = ps.rules[type] || {};
    for (const [leaves, set] of Object.entries(byLeaves)) {
      const cur = ps.rules[type][leaves];
      if (!cur) { ps.rules[type][leaves] = JSON.parse(JSON.stringify(set)); continue; }
      // مينا أكد عرض ضرفة الجرار درفتين بس؛ الباقي بنسجّل مصدره من غير ما نلمس أرقامه
      if (type === 'sliding' && leaves === '2' && cur.sashW) cur.sashW.offset = -0.6;
      // «ضرفتين داخل ضرفتين»: + ٥ مم على العرض قبل القسمة (من مينا)
      if (type === 'sliding' && leaves === '4' && cur.sashW) { cur.sashW.preAdd = 0.5; cur.sashW.offset = 0; }
      cur.source = set.source || cur.source;
      cur.sourceLabel = set.sourceLabel || cur.sourceLabel;
    }
  }
  return true;
}

/**
 * الجدول الموثق (١٢ ديسمبر): النظام بقى بيانات لكل قطاع، والافتراضي MAC.
 * - أرقام مينا القديمة بتتنقل لنظام باسمه (mena_custom) وبتبقى اختيار، مش الافتراضي.
 * - PS صغير بيرجع لجدوله المجتمعي المطبوع.
 * - الافتراضي لكل نوع شغل بقى نظام MAC (مرة واحدة؛ بعد كده اختيار الورشة هو اللي يمشي).
 */
function applyDocumentedDefaults(settings) {
  if(!settings)return false;
  const D=DEFAULT_SETTINGS;
  const old=settings.migrations?.documentedSystems;
  if(settings.migrations?.profileBasisV2)return false;
  settings.migrations={...(settings.migrations||{}),profileBasisV2:1};
  settings.profileSystems ||= {};
  if(!old && settings.profileSystems.ps_small?.rules && !settings.profileSystems.mena_custom){
    settings.profileSystems.mena_custom={...structuredClone(D.profileSystems.mena_custom),rules:structuredClone(settings.profileSystems.ps_small.rules)};
  }
  const custom=settings.profileSystems.mena_custom;
  if(custom){custom.name=custom.name==='نظام مينا — مخصص للورشة'?D.profileSystems.mena_custom.name:custom.name;
    custom.rules ||= {};custom.rules.sliding_door ||= structuredClone(D.profileSystems.mena_custom.rules.sliding_door);}
  settings.materials ||= {};settings.materials.pvc ||= structuredClone(D.materials.pvc);
  const profiles=settings.materials.pvc.profileSystems;
  if(profiles){for(const id of ['katra_s120','katra_c70']){
    profiles[id] ||= structuredClone(D.materials.pvc.profileSystems[id]);
    profiles[id].frameGrowMm=116;profiles[id].strictDeductions=true;
  }}
  for(const id of ['katra_s120','katra_c70'])if(settings.profileSystems[id]){settings.profileSystems[id].strictDeductions=true;settings.profileSystems[id].frameGrowMm=116;}
  // Leave all saved orders and all recorded profile choices alone.
  return true;
}

function mergeNewDefaults(settings) {
  if (!settings) return false;
  const D = DEFAULT_SETTINGS;
  let changed = false;
  const mergeMap = (key, defaults) => {
    if (!defaults) return;
    settings[key] = settings[key] || {};
    for (const [k, v] of Object.entries(defaults)) {
      if (!(k in settings[key])) {
        settings[key][k] = JSON.parse(JSON.stringify(v));
        changed = true;
      }
    }
  };
  mergeMap('profileSystems', D.profileSystems);
  // القطاع الموجود قبل كده بياخد الحقول الجديدة اللي مش موجودة عنده بس
  for (const [k, def] of Object.entries(D.profileSystems || {})) {
    const ps = settings.profileSystems[k];
    if (!ps) continue;
    for (const [f, v] of Object.entries(def)) {
      if (ps[f] === undefined) { ps[f] = JSON.parse(JSON.stringify(v)); changed = true; }
    }
  }
  mergeMap('tax', D.tax);
  mergeMap('systems', D.systems);
  mergeMap('accessories', D.accessories);
  mergeMap('glass', D.glass);
  return changed;
}


// ===== الربح: للورشة بس، مابيظهرش في ورقة العميل ولا الفاتورة =====
// التكلفة بتتحسب من نفس دالة الأمر (مش حساب تاني هنا) عشان الورشة تشوف الرقم جاي منين،
// والمصنعية والإكسسوار والأجور بيظهروا كبنود تكلفة. ولو أي سعر شراء أو أجرة مش متسجل،
// الربح «مش معروف» ومكتوب ناقص إيه — البرنامج مش بيفترض صفر.
// تحذير واحد لكل مكان فيه فلوس: لو فيه بند سعره مش معروف، الربح/العرض مش حقيقي
function costWarningBanner(missing = [], kind = 'profit') {
  const list = (missing || []).filter(Boolean);
  if (!list.length) return '';
  return `<div class="card" style="border-color:#e8c9a0;background:#fff9f0">
    <b>${t('money.unknownTitle')}</b>
    <p class="muted" style="font-size:12px;margin:6px 0 0">${t(kind === 'quote' ? 'money.unknownQuote' : 'money.unknownProfit')}</p>
    <p class="muted" style="font-size:12px;margin:6px 0 0">${esc(list.slice(0, 6).join(' · '))}</p>
  </div>`;
}

function profitCard(o) {
  let comp = null;
  try { comp = computeOrder(applyColourPrices(draftFromOrder(o), state.settings), state.settings); } catch (e) { comp = null; }
  const c = (comp && comp.cost) || null;
  // «إيه الناقص» حالة حالية، مش لقطة محفوظة: لو الورشة سجّلت السعر/الوزن بعد كده،
  // الأمر المحفوظ ما يفضلش يقول «التكلفة ناقصة». الأرقام نفسها (costTotal/total) بتفضل
  // من النسخة المحفوظة — النقص هو اللي بيتحدّث.
  const costMissing = (c && Array.isArray(c.missing)) ? c.missing.filter(Boolean) : ((Array.isArray(o.costMissing) ? o.costMissing : []).filter(Boolean));
  const knownByRecord = typeof o.costKnown === 'boolean' ? o.costKnown : !!(c && c.known);
  // لو الحساب الحالي بقى شايف نقص، الربح المحفوظ مش موثوق — نقوله «مش معروف» بدل رقم قديم
  const liveComplete = !c || c.known !== false;
  const costKnown = knownByRecord && liveComplete && Number(o.costTotal) > 0;
  const cost = costKnown ? Number(o.costTotal) : null;
  const sale = o.total == null || o.total === '' ? null : Number(o.total);
  const profitKnown = costKnown && sale != null;
  const r2n = (n) => Math.round(n * 100) / 100;
  const profit = profitKnown ? r2n(sale - cost) : null;
  const pct = profitKnown && sale ? Math.round((Math.abs(profit) / sale) * 1000) / 10 : null;
  const profitText = !profitKnown ? t('profit.unknown')
    : profit < 0 ? t('profit.lossAmount', { amount: egp(Math.abs(profit)), pct: pct != null ? pct + '٪' : '' })
      : `${egp(profit)}${pct != null ? ' · ' + pct + '٪' : ''}`;
  const estimated = Object.entries(state.settings.profileSystems || {})
    .filter(([, p]) => (p.pricePerKg != null && p.pricePerKg !== '') && p.source === 'estimate')
    .map(([, p]) => Number(p.pricePerKg));
  const estPrice = estimated.length ? Math.max(...estimated) : null;
  return `${costWarningBanner(costMissing, 'profit')}<div class="card">
    <h2>${t('profit.title')}</h2>
    <div class="sum"><span>${t('profit.cost')}</span><b>${cost == null ? t('profit.unknown') : egp(cost)}</b></div>
    ${c ? `<div class="muted" style="font-size:12px">
      ${t('profit.alu')} ${c.known ? egp(c.aluminium) : '—'} · ${t('profit.waste')} ${c.known ? egp(c.waste.amount) : '—'} (${pctLabel(c.waste.pct)}) · ${t('profit.glass')} ${c.known ? egp(c.glass) : '—'} · ${t('profit.acc')} ${c.known ? egp(c.accessories) : '—'} · ${t('profit.labour')} ${c.known ? egp(c.labour) : '—'}${c.wages ? ` · ${t('profit.wages')} ${egp(c.wages)}` : ''}${c.sheets ? ` · ${t('profit.sheets')} ${c.known ? egp(c.sheets) : '—'}` : ''}${c.extras ? ` · ${t('profit.extras')} ${egp(c.extras)}` : ''}
      = <b>${c.known ? egp(c.total) : t('profit.unknown')}</b>
    </div>
    ${c.known && cost != null && Math.abs(c.total - cost) > 1 ? `<p class="muted" style="font-size:12px">${t('profit.drift', { a: egp(cost), b: egp(c.total) })}</p>` : ''}` : ''}
    ${costMissing.length ? `<p class="muted" style="font-size:12px;color:#b45309">${t('profit.missing', { list: costMissing.slice(0, 6).join(' · ') })}</p>` : ''}
    ${estimatedPriceNote(o, state.settings)}
    ${(() => { const f = costFlags(state.settings); return f.estimated ? `<p class="muted" style="font-size:12px;color:#b45309">${t('cost2.profitFlag', { r: f.reasons.map((x) => x === 'wages' ? t('cost2.wages') : t('cost2.overheads')).join(' + ') })} <a href="#/settings/costs">${t('cost2.open')}</a></p>` : ''; })()}
    <div class="sum"><span>${t('profit.sale')}</span><b>${sale == null ? t('profit.unknown') : egp(sale)}</b></div>
    <div class="sum"><span>${profitKnown && profit < 0 ? t('profit.loss') : t('profit.profit')}</span><b style="color:${profitKnown && profit < 0 ? 'var(--accent)' : 'var(--ok)'}">${profitText}</b></div>
    ${profitKnown && profit < 0 ? `<p class="muted" style="color:var(--accent)">${t('profit.below')}</p>` : ''}
    ${!profitKnown ? `<p class="muted" style="font-size:12px">${t('profit.unknownNote')}</p>` : ''}
    ${estPrice != null && profitKnown && profit < 0 ? `<p class="muted" style="font-size:12px">${t('profit.estimate', { n: estimated.length, p: estPrice })}</p>` : ''}
    <p class="muted">${t('profit.note')}</p>
  </div>`;
}

// ===== كتالوج الإكسسوارات والزجاج: كود وصورة ووحدة وسعر ومخزون، ويدخل تكلفة أمر الشغل =====
function viewAccessories() {
  setHeader('الإكسسوارات والزجاج', '#/');
  const S = state.settings;
  const items = catalogOf(S);
  const cat = state.accCat || 'all';
  const linked = items.filter((i) => i.linkType && i.linkKey).length;
  const empty = items.filter((i) => !(Number(i.stock) > 0)).length;
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>${arDigits(items.length)} صنف · ${arDigits(linked)} داخل التكلفة</span><span class="muted">${arDigits(empty)} مخزونه صفر</span></div>
      <div class="field" style="margin-top:8px"><label>دوّر بالاسم أو الكود</label>
        <input id="accq" value="${esc(state.accQuery || '')}" placeholder="مفصلة"></div>
      <div class="chips" style="margin-top:8px">
        <button type="button" class="chip ${cat === 'all' ? 'on' : ''}" data-acat="all">الكل</button>
        ${CATEGORIES.map((c) => `<button type="button" class="chip ${cat === c.key ? 'on' : ''}" data-acat="${esc(c.key)}">${esc(c.name)}</button>`).join('')}
      </div>
    </div>
    <button class="btn primary block" id="accAdd" style="margin-bottom:10px">+ صنف جديد</button>
    <div id="acclist"></div>
    <p class="muted" style="margin:10px 6px 0">الصنف اللي بتربطه ببند تكلفة (مفصلة، مقبض، نوع زجاج) سعره هنا هو اللي بيتحسب في أمر الشغل، والمخزون بيتقارن بالمطلوب في «الشراء والقص».</p>
    <div style="height:12px"></div>`;

  const root = view();
  const box = $('#acclist', root);
  const draw = () => {
    const q = String(state.accQuery || '').trim().toLowerCase();
    const list = catalogOf(S).filter((it) => (cat === 'all' || it.category === cat)
      && (!q || `${it.name} ${it.code} ${categoryName(it.category)}`.toLowerCase().includes(q)))
      .sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    box.innerHTML = list.length ? `<div class="acclist">${list.map((it) => `<div class="acccard" data-acc="${esc(it.id)}">
      <div class="accphoto"><img data-photo="${esc(it.photoId || '')}" alt=""></div>
      <div class="accinfo">
        <div class="accname">${esc(it.name)}</div>
        <div class="accsub">${esc(categoryName(it.category))}${it.code ? ' · ' + esc(it.code) : ''} · ${esc(it.unit)}</div>
        <div class="accmeta">${Number(it.price) > 0 ? egp(it.price) : 'السعر مش متسجل'} · مخزون ${arDigits(it.stock || 0)}
          ${it.linkType && it.linkKey ? ' · <span class="badge">في التكلفة</span>' : ''}
          · <a href="#/accessory/${esc(it.id)}" style="text-decoration:underline">الحركة والرصيد</a>
          ${!(Number(it.stock) > 0) ? ' · <span class="badge warn">مخزون صفر</span>' : ''}</div>
        ${(() => {
          const ps = priceState(it, todayISO());
          if (ps.state === 'none') return '';
          const when = ps.at ? `آخر تحديث ${moveDate(ps.at)}` : 'تاريخ التحديث مش متسجل';
          const src = ps.source ? `المصدر: ${esc(ps.source)}` : 'المصدر مش متسجل';
          const warn = ps.state === 'stale' ? '<span class="badge warn">قديم — راجعه</span>'
            : (ps.state === 'nodate' || ps.state === 'nosource' ? '<span class="badge warn">من غير مصدر</span>' : '');
          return `<div class="accsub" style="margin-top:2px">${when} · ${src} ${warn}</div>`;
        })()}
      </div>
      <div class="accamt">›</div>
    </div>`).join('')}</div>` : `<div class="card"><p class="muted">${catalogOf(S).length
      ? 'مفيش أصناف بالفلتر ده.' : 'لسه مفيش أصناف. ضيف مفصلات ومقابض وزجاج وسيلكون بأكوادها وأسعارها ومخزونها، وحط صورة لكل صنف.'}</p></div>`;
    hydratePhotos(box);
  };
  draw();

  $('#accq', root).addEventListener('input', (e) => { state.accQuery = e.target.value; draw(); });
  root.querySelectorAll('[data-acat]').forEach((b) => {
    b.onclick = () => { state.accCat = b.dataset.acat; viewAccessories(); };
  });
  $('#accAdd', root).onclick = () => openAccessorySheet(null);
  box.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    const card = e.target.closest('[data-acc]');
    if (!card) return;
    openAccessorySheet(catalogOf(S).find((x) => x.id === card.dataset.acc));
  });
}

/**
 * حركة صنف إكسسوار: الرصيد من المستندات، استلام، تسوية، وسجل الحركة.
 * مفيش رقم مخزّن بيتعدّل في مكانه — كل تعديل مستند بتاريخه.
 */
function viewAccessory(id) {
  const S = state.settings;
  const it = catalogOf(S).find((x) => x.id === id);
  if (!it) { location.hash = '#/accessories'; return; }
  setHeader(it.name, '#/accessories');
  const docs = accessoryDocs();
  const rows = accessoryBalances(docs);
  const bal = rows.find((r) => r.itemId === id) || { in: 0, out: 0, left: 0 };
  const avg = accessoryAvgCost(docs, id);
  const val = avg == null ? null : Math.round(bal.left * avg * 100) / 100;
  const mv = accessoryMoves(docs, id);
  const unit = it.unit || 'قطعة';
  const mine = [...(docs.deliveries || []).filter((d) => d.itemId === id).map((d) => ({ ...d, kind: 'استلام' })),
    ...(docs.issues || []).filter((i) => (i.lines || []).some((l) => l.itemId === id)).map((i) => ({ date: i.date, savedAt: i.savedAt, kind: 'صرف', note: i.orderLabel, qty: (i.lines || []).filter((l) => l.itemId === id).reduce((a, l) => a + Number(l.qty || 0), 0) })),
    ...(docs.adjustments || []).filter((a) => a.itemId === id).map((a) => ({ ...a, kind: 'تسوية' }))]
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>الرصيد</span><b>${arDigits(bal.left)} ${esc(unit)}</b></div>
      <div class="sum"><span>داخل · خارج</span><span>${arDigits(bal.in)} · ${arDigits(bal.out)}</span></div>
      <div class="sum"><span>متوسط التوريد</span><span>${avg == null ? 'مش معروفة' : egp(avg)}</span></div>
      <div class="sum"><span>تقييم الرصيد</span><b>${val == null ? 'مش معروفة' : egp(val)}</b></div>
      <p class="muted" style="margin:6px 0 0;font-size:12px">الرصيد = استلام − صرف ± تسوية. مفيش رقم مخزّن بيتعدّل في مكانه.</p>
    </div>

    <div class="card">
      <h2>استلام إكسسوار</h2>
      <p class="muted" style="margin:0 0 8px">الكمية اللي دخلت المخزن بسعر شرائها — متوسط التكلفة بيتحسب من هنا.</p>
      <form id="accRcv">
        <div class="row">
          <div style="flex:1"><label>الكمية (${esc(it.unit || 'قطعة')})</label><input id="acRcvQty" inputmode="decimal" placeholder="—"></div>
          <div style="flex:1"><label>سعر الوحدة</label><input id="acRcvCost" inputmode="decimal" placeholder="—"></div>
        </div>
        <div class="row" style="margin-top:8px">
          <div style="flex:1"><label>التاريخ</label>${dmyField('accrcv', todayISO(), { target: '#accrcv' })}<input id="accrcv" type="hidden" value="${todayISO()}"></div>
          <div style="flex:1"><label>رقم فاتورة المورد (اختياري)</label><input id="acRcvInv"></div>
        </div>
        <button class="btn primary block" type="submit" style="margin-top:8px">سجّل الاستلام</button>
      </form>
    </div>

    <div class="card">
      <h2>تسوية</h2>
      <p class="muted" style="margin:0 0 8px">فرق جرد أو تالف. اكتب الكمية بالسالب لو نقصت، وبالموجب لو زادت — والسبب اختياري.</p>
      <form id="accAdj">
        <div class="row">
          <div style="flex:1"><label>الكمية (+/−)</label><input id="acAdjQty" inputmode="decimal" placeholder="—"></div>
          <div style="flex:1"><label>السبب</label><input id="acAdjNote" placeholder="جرد، تالف..."></div>
        </div>
        <div class="row" style="margin-top:8px">
          <div style="flex:1"><label>التاريخ</label>${dmyField('accadj', todayISO(), { target: '#accadj' })}<input id="accadj" type="hidden" value="${todayISO()}"></div>
        </div>
        <button class="btn block" type="submit" style="margin-top:8px">سجّل التسوية</button>
      </form>
    </div>

    <div class="card">
      <h2>سجل الحركة (${arDigits(mv.rows.length - 1)})</h2>
      ${mine.length ? mv.rows.filter((r) => !r.opening).map((r) => {
        // وحدة الصنف هي اللي بتتكتب (قطعة/متر) — «عود» بتاعة القطاعات مش هنا
        const when = [moveDate(r.date), r.ts ? moveTime(r.ts) : '', r.kind, r.ref].filter(Boolean).join(' · ');
        const move = [r.in ? 'داخل ' + arDigits(r.in) + ' ' + unit : '', r.out ? 'خارج ' + arDigits(r.out) + ' ' + unit : ''].filter(Boolean).join(' · ');
        return `<div class="sum" style="font-size:12px">
          <span>${esc(when)}</span>
          <span>${esc(move)} · <b>الرصيد ${arDigits(r.balance)} ${esc(unit)}</b></span>
        </div>`;
      }).join('') : '<p class="muted">مفيش حركة لسه.</p>'}
      <p class="muted" style="font-size:12px;margin:6px 0 0">آخر رصيد ${arDigits(mv.closing)} ${esc(unit)}</p>
    </div>
    <div style="height:12px"></div>`;

  const root = view();
  $('#accRcv', root).onsubmit = async (e) => {
    e.preventDefault();
    const qty = accQty($('#acRcvQty', root).value);
    const unitCost = accQty($('#acRcvCost', root).value);
    if (qty == null || !(qty > 0)) { toast('اكتب الكمية اللي دخلت المخزن'); return; }
    if (unitCost != null && !(unitCost >= 0)) { toast('سعر الوحدة مش رقم'); return; }
    const rec = {
      id: uid('accdel'), itemId: id, qty,
      unitCost: unitCost == null ? null : unitCost,
      date: $('#accrcv', root).value || todayISO(),
      invoiceNo: String($('#acRcvInv', root).value || '').trim(),
      savedAt: new Date().toISOString()
    };
    rec.workshopId = wid();
    await db.put('accessoryDeliveries', rec);
    state.accessoryDeliveries = [...(state.accessoryDeliveries || []), rec];
    toast('اتسجل الاستلام');
    viewAccessory(id);
  };
  $('#accAdj', root).onsubmit = async (e) => {
    e.preventDefault();
    const qty = accQty($('#acAdjQty', root).value);
    if (qty == null || !qty) { toast('اكتب كمية التسوية (بالسالب لو نقصت)'); return; }
    const rec = {
      id: uid('accadj'), itemId: id, qty,
      date: $('#accadj', root).value || todayISO(),
      note: String($('#acAdjNote', root).value || '').trim(),
      savedAt: new Date().toISOString()
    };
    rec.workshopId = wid();
    await db.put('accessoryAdjustments', rec);
    state.accessoryAdjustments = [...(state.accessoryAdjustments || []), rec];
    toast('اتسجلت التسوية');
    viewAccessory(id);
  };
}

/** شيت صنف: إضافة أو تعديل — الاسم والكود والتصنيف والوحدة والسعر والمخزون والصورة والربط بالتكلفة. */
function openAccessorySheet(item) {
  const S = state.settings;
  const rec = item ? { ...item } : newCatalogItem({ unit: 'قطعة' });
  const cur = linkValue(rec);
  const accOpts = Object.entries(S.accessories || {})
    .map(([k, a]) => `<option value="accessory:${esc(k)}" ${cur === 'accessory:' + k ? 'selected' : ''}>مستهلك — ${esc(a.name || k)}</option>`).join('');
  const glassOpts = Object.entries(S.glass || {})
    .map(([k, g]) => `<option value="glass:${esc(k)}" ${cur === 'glass:' + k ? 'selected' : ''}>زجاج — ${esc(g.name || k)}</option>`).join('');
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = `<div class="sheetbox">
    <h2 style="margin:0 0 10px">${item ? 'تعديل صنف' : 'صنف جديد'}</h2>
    <div class="row" style="align-items:center;gap:10px;margin-bottom:10px">
      <button type="button" class="finphoto" id="acPhoto" style="width:64px;height:64px" aria-label="صورة الصنف">
        <img data-photo="${esc(rec.photoId || '')}" alt=""><span class="finphotoplus" aria-hidden="true">+</span>
      </button>
      <input type="file" accept="image/*" capture="environment" id="acFile" hidden>
      <div class="muted" style="font-size:12px">صورة الصنف من الكاميرا أو المعرض — بتتصغّر وبتتخزن على الجهاز.</div>
    </div>
    <div class="field"><label>الاسم</label><input id="acName" value="${esc(item ? rec.name : '')}" placeholder="مثال: مفصلة هيدروليك"></div>
    <div class="row">
      <div style="flex:1"><label>الكود</label><input id="acCode" value="${esc(rec.code)}" placeholder="HF-01"></div>
      <div style="flex:1"><label>التصنيف</label><select id="acCat">${CATEGORIES.map((c) => `<option value="${esc(c.key)}" ${rec.category === c.key ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
    </div>
    <div class="row">
      <div style="flex:1"><label>الوحدة</label><input id="acUnit" value="${esc(rec.unit)}"></div>
      <div style="flex:1"><label>السعر (فاضي = مش متسجل)</label><input id="acPrice" type="text" inputmode="decimal" value="${Number(rec.price) > 0 ? esc(rec.price) : ''}" placeholder="—"></div>
      <div style="flex:1"><label>المخزون</label><input id="acStock" type="text" inputmode="decimal" value="${item ? esc(accessoryLeft(accessoryDocs(), rec.id)) : ''}" placeholder="—"></div>
    </div>
    <div class="field"><label>يدخل التكلفة كـ</label>
      <select id="acLink"><option value="" ${cur ? '' : 'selected'}>من غير ربط</option>
        ${accOpts ? `<optgroup label="مستهلكات">${accOpts}</optgroup>` : ''}
        ${glassOpts ? `<optgroup label="زجاج">${glassOpts}</optgroup>` : ''}
      </select>
      <div class="muted" style="font-size:12px">لما تربطه، سعر الصنف ده هو اللي بيتحسب في أمر الشغل.</div>
    </div>
    <div class="field"><label>ملاحظة</label><input id="acNote" value="${esc(rec.note)}"></div>
    <button class="btn primary block" id="acSave" style="margin-top:8px">حفظ</button>
    ${item ? `<button class="btn danger block" id="acDel" style="margin-top:6px">امسح الصنف</button>` : ''}
    <button class="btn block" id="acCancel" style="margin-top:6px">إلغاء</button>
  </div>`;
  document.body.appendChild(sheet);
  hydratePhotos(sheet);
  let newPhoto = null;
  const photoBtn = sheet.querySelector('#acPhoto');
  const fileInput = sheet.querySelector('#acFile');
  photoBtn.onclick = () => fileInput.click();
  fileInput.onchange = async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    try {
      newPhoto = await savePhotoFile(file, { id: mediaId('acc') });
      rec.photoId = newPhoto;
      const img = photoBtn.querySelector('img');
      img.src = await photoUrl(newPhoto);
      img.classList.remove('noimg');
    } catch (e) { toast(e.message || 'الصورة مش مقبولة'); }
  };
  const close = async () => {
    if (newPhoto && (!item || item.photoId !== newPhoto)) await dropPhoto(newPhoto);
    sheet.remove();
  };
  sheet.querySelector('#acCancel').onclick = close;
  sheet.querySelector('#acSave').onclick = async () => {
    const name = String(sheet.querySelector('#acName').value || '').trim();
    if (!name) { toast('اسم الصنف مطلوب'); return; }
    const link = parseLink(sheet.querySelector('#acLink').value);
    // المخزون في الخانة هو رصيد المستندات. أي تعديل يدوي بيتسجل حركة (قديم → جديد + السبب)،
    // مش رقم بيتكتب في مكانه — عشان التصحيح ما يضيّعش الأثر.
    const typed = accQty(sheet.querySelector('#acStock').value);
    const current = item ? accessoryLeft(accessoryDocs(), rec.id) : 0;
    let stockMove = null;
    if (typed != null && Number.isFinite(typed) && Math.round(typed * 100) !== Math.round(current * 100)) {
      stockMove = {
        id: uid('accadj'),
        itemId: rec.id,
        qty: Math.round((typed - current) * 100) / 100,
        date: todayISO(),
        note: `تعديل يدوي من شاشة الصنف — كان ${current}، بقى ${typed}`,
        savedAt: new Date().toISOString()
      };
      stockMove.workshopId = wid();
    }
    upsertItem(S, {
      ...rec, name,
      code: sheet.querySelector('#acCode').value,
      category: sheet.querySelector('#acCat').value,
      unit: sheet.querySelector('#acUnit').value || 'قطعة',
      price: sheet.querySelector('#acPrice').value,
      stock: sheet.querySelector('#acStock').value,
      note: sheet.querySelector('#acNote').value,
      photoId: rec.photoId || null,
      linkType: link.linkType, linkKey: link.linkKey
    });
    // سعر الصنف بيدخل التكلفة من غير ما تفتح مكان تاني
    const applied = applyCatalogPrices(S);
    await saveWorkshop();
    await db.saveSettings(S);
    if (stockMove) {
      await db.put('accessoryAdjustments', stockMove);
      state.accessoryAdjustments = [...(state.accessoryAdjustments || []), stockMove];
    }
    newPhoto = null;
    sheet.remove();
    toast(stockMove
      ? `اتحفظ · المخزون اتسجل حركة (${stockMove.qty > 0 ? '+' : ''}${stockMove.qty})`
      : (applied.changed.length ? `اتحفظ · التكلفة اتحدّثت (${applied.changed.length})` : 'اتحفظ'));
    viewAccessories();
  };
  const del = sheet.querySelector('#acDel');
  if (del) del.onclick = async () => {
    if (!await confirmSheet('تمسح الصنف ده من الكتالوج؟', { okText: 'امسح الصنف' })) return;
    removeCatalogItem(S, rec.id);
    await saveWorkshop();
    await db.saveSettings(S);
    if (rec.photoId) await dropPhoto(rec.photoId);
    sheet.remove();
    toast('اتمسح');
    viewAccessories();
  };
}

// ===== معرض الأعمال: كل صورة للعميل بتتحفظ لوحدها، وتتشارك واحدة أو مجموعة =====
async function saveOrderToGallery(order, canvas) {
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.85));
  if (!blob) return null;
  const imageId = await putPhoto(mediaId('gal'), blob);
  const rec = galleryRecord({ order: { ...order, workshopId: wid() }, imageId });
  await db.put(GALLERY_STORE, rec);
  state.gallery = [...(state.gallery || []), rec];
  return rec;
}

function viewGallery() {
  setHeader('معرض الأعمال', '#/');
  const all = state.gallery || [];
  const st = galleryStats(all);
  const picked = state.galleryPicked || [];
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>${arDigits(st.count)} صورة · ${arDigits(st.customers)} عميل</span><span class="muted">محفوظة على الجهاز</span></div>
      <div class="field" style="margin-top:8px"><label>دوّر باسم العميل أو التاريخ</label>
        <input id="gq" value="${esc(state.galleryQuery || '')}" placeholder="اسم العميل"></div>
      <div class="chips" style="margin-top:8px">
        ${[[0, 'الكل'], [7, 'آخر ٧ أيام'], [30, 'آخر ٣٠ يوم']].map(([d, n]) => `<button type="button" class="chip ${Number(state.galleryDays) === d ? 'on' : ''}" data-gdays="${d}">${n}</button>`).join('')}
      </div>
    </div>
    <div id="galgrid"></div>
    <div id="galempty"></div>
    ${picked.length ? `<div class="galshare">
      <button class="btn primary block" id="gshare">شارك المختار (${arDigits(picked.length)})</button>
      <button class="btn block" id="gclear" style="margin-top:6px">إلغاء الاختيار</button></div>` : ''}
    <div style="height:12px"></div>`;

  const root = view();
  const grid = $('#galgrid', root);
  const drawGrid = () => {
    const list = filterGallery(state.gallery || [], { q: state.galleryQuery, days: state.galleryDays });
    const sel = state.galleryPicked || [];
    grid.innerHTML = list.length ? `<div class="galgrid">${list.map((g) => `
      <div class="galcard${sel.includes(g.id) ? ' picked' : ''}" data-gal="${esc(g.id)}">
        <button type="button" class="galpick" data-gpick="${esc(g.id)}" aria-label="اختار الصورة">${sel.includes(g.id) ? '✓' : ''}</button>
        <div class="galthumb"><img data-photo="${esc(g.imageId || '')}" alt=""></div>
        <div class="galinfo"><div class="gname">${esc(g.customerName || 'من غير اسم')}</div>
          <div class="gsub">${esc(arDate(g.date))} · ${esc(g.sizes)}</div></div>
      </div>`).join('')}</div>` : '';
    const empty = $('#galempty', root);
    empty.innerHTML = list.length ? '' : `<div class="card"><p class="muted">${(state.gallery || []).length
      ? 'مفيش صور بالفلتر ده.'
      : 'لسه مفيش صور في المعرض. من أمر شغل → تصميم الغرفة → «صورة التصميم للعميل»: الصورة بتتحفظ هنا لوحدها مع اسم العميل والمقاسات.'}</p></div>`;
    hydratePhotos(grid);
  };
  drawGrid();

  $('#gq', root).addEventListener('input', (e) => { state.galleryQuery = e.target.value; drawGrid(); });
  root.querySelectorAll('[data-gdays]').forEach((b) => {
    b.onclick = () => { state.galleryDays = Number(b.dataset.gdays) || 0; viewGallery(); };
  });
  grid.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-gpick]');
    if (pick) {
      const id = pick.dataset.gpick;
      const cur = state.galleryPicked || [];
      state.galleryPicked = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      viewGallery();
      return;
    }
    const card = e.target.closest('[data-gal]');
    if (card) openGallerySheet((state.gallery || []).find((g) => g.id === card.dataset.gal));
  });
  const share = $('#gshare', root);
  if (share) share.onclick = () => shareGallery((state.gallery || []).filter((g) => (state.galleryPicked || []).includes(g.id)));
  const clear = $('#gclear', root);
  if (clear) clear.onclick = () => { state.galleryPicked = []; viewGallery(); };
}

/** صورة واحدة كبيرة + مشاركة + مسح. */
function openGallerySheet(rec) {
  if (!rec) return;
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = `<div class="sheetbox">
    <h2 style="margin:0 0 10px">${esc(rec.customerName || 'تصميم')}</h2>
    <div class="galbig"><img data-photo="${esc(rec.imageId || '')}" alt=""></div>
    <div class="sum"><span>التاريخ</span><span>${esc(arDate(rec.date))}</span></div>
    <div class="sum"><span>المقاسات</span><span>${esc(rec.sizes)}</span></div>
    ${rec.total != null ? `<div class="sum"><span>قيمة الأمر</span><span>${egp(rec.total)}</span></div>` : ''}
    <button class="btn primary block" id="gsh" style="margin-top:10px">شارك الصورة للعميل</button>
    ${rec.orderId ? `<a class="btn block" href="#/order/${esc(rec.orderId)}/design" style="margin-top:6px">افتح التصميم</a>` : ''}
    <button class="btn danger block" id="gdel" style="margin-top:6px">امسح من المعرض</button>
    <button class="btn block" id="gclose" style="margin-top:6px">إغلاق</button>
  </div>`;
  document.body.appendChild(sheet);
  hydratePhotos(sheet);
  sheet.querySelector('#gsh').onclick = () => shareGallery([rec]);
  sheet.querySelector('#gclose').onclick = () => sheet.remove();
  sheet.querySelector('#gdel').onclick = async () => {
    if (!await confirmSheet('تمسح الصورة دي من المعرض؟', { okText: 'امسح الصورة' })) return;
    await db.del(GALLERY_STORE, rec.id);
    state.gallery = (state.gallery || []).filter((g) => g.id !== rec.id);
    state.galleryPicked = (state.galleryPicked || []).filter((x) => x !== rec.id);
    if (rec.imageId) await dropPhoto(rec.imageId);
    sheet.remove();
    toast('اتشالت من المعرض');
    viewGallery();
  };
}

/** مشاركة صورة أو مجموعة: ملفات مرة واحدة لو المتصفح يقدر، وإلا تنزيل. */
async function shareGallery(recs = []) {
  const files = [];
  for (const r of recs) {
    const f = await photoFile(r.imageId, galleryFileName(r));
    if (f) files.push(f);
  }
  if (!files.length) { toast('مفيش صورة تشارك'); return; }
  try {
    if (navigator.canShare && navigator.canShare({ files })) {
      await navigator.share({ files, title: files.length > 1 ? 'معرض الأعمال' : 'تصميم' });
      return;
    }
  } catch (e) { void e; }
  for (const f of files) {
    const url = URL.createObjectURL(f);
    const a = document.createElement('a');
    a.href = url; a.download = f.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 6000);
  }
  toast(files.length > 1 ? `اتنزّل ${arDigits(files.length)} صور` : 'الصورة اتنزّلت');
}

// ===== تصميم الغرفة: ٢D و٣D، والوحدة هي نفس وحدة أمر الشغل =====
/** صور ألوان القطاعات المستخدمة في الأمر: {اسم اللون: صورة} — للـ3D. */
async function loadDesignPhotos(order) {
  const map = {};
  for (const u of order.units || []) {
    for (const f of finishesOf(state.settings, u.profileSystem)) {
      if (!f.photoId || map[f.name]) continue;
      const img = await photoImage(f.photoId);
      if (img) map[f.name] = img;
    }
  }
  return map;
}

const assistantDesignBanner=`<div id="designAssistantGuide" class="card no-print"><h2>مساعد التصميم خطوة بخطوة</h2><p id="designAssistantStep" role="status"></p><div class="row"><button class="btn" id="designAssistantShow">وريني مكانها</button><button class="btn primary" id="designAssistantNext">الخطوة اللي بعدها</button></div><button class="btn" id="designAssistantExit" style="margin-top:8px">إلغاء المساعدة</button></div>`;
const assistantDesignText = {
  locked: 'الأمر اتحوّل لفاتورة. افتح أمر شغل من غير فاتورة عشان تعدّل التصميم.',
  catalogue: 'في المساعدة اختار حاجة متسجلة. لو عايز تضيف كود جديد افتح التصميم العادي.',
  save: 'تأكيد حفظ التصميم',
  next: 'الخطوة اللي بعدها',
  select: 'اختار وحدة واضغط «عدّل» الأول، أو عدّي لو الاختيار مش موجود.',
  leave: 'تسيب تعديلات التصميم من غير حفظ؟',
  changed: 'الأمر اتغير. ارجع وافتحه تاني قبل الحفظ.',
  saved: 'التصميم اتحفظ.',
  failed: 'التصميم ما اتحفظش. حاول تاني.',
};
const assistantDesignSteps=[
      ['اختار الوحدة اللي عايز تعدّلها. دوس عليها في الرسم، ولو أنت في ٣D اختار «عدّل». ممكن تبدأ بوحدة متسجلة من «+ وحدة».','#designStage'],
      ['راجع العرض والارتفاع واكتب المقاس اللي قسته. متحطش مقاس من عندك.','#selW'],
      ['اختار لون من الألوان اللي ظاهرة. لو مفيش اللون المطلوب، سيبه زي ما هو.','#designColors'],
      ['لو دي وحدة مطبخ، اختار الحشو المتسجل للوش. لو الاختيار مش موجود، عدّي الخطوة.','#designPart-panel'],
      ['اختار المقبض المتسجل أو مدمج في القطاع لو ده اللي اخترته. لو مش موجود، سيبه.','#designPart-handle'],
      ['راجع كل التعديلات على الرسم. لسه مفيش حاجة اتحفظت. لو كده تمام، اضغط تأكيد حفظ التصميم.','#designStage']
    ];
// ===== تصميم المطبخ 3D — شاشة واحدة =====
// المطبخ بيتوزّع لوحده على الطول (خط · L · U)، والمقاس بأزرار + / −،
// وشريط واحد تحت: شكل · مقاس · لون · حفظ + فتحة · صورة · 2D.
const D3_LADDER = [90, 80, 60, 45, 30];

function d3Units(layout, settings, prev = [], style = {}) {
  // أول وحدة أرضية في المطبخ الافتراضي بتبقى أدراج — عشان يبان مطبخ من أول لمسة
  const systems = Object.entries(settings.profileSystems || {});
  const kitchenProfile = (systems.find(([, p]) => p && p.rules && p.rules.kitchen && !p.referenceOnly) || systems[0] || [])[0] || '';
  const color = style.color || (prev[0] && prev[0].color) || 'أبيض';
  // أول وحدة أرضية بتتعمل أدراج (٣ أدراج) — مطبخ حقيقي من أول لمسة مش كله أبواب
  let drawerDone = false;
  return layout.units.map((u) => {
    const old = prev.find((p) => p && p.id === 'dk-' + u.key);
    const makeDrawers = u.front === 'drawers' || (u.tier === 'base' && !drawerDone);
    if (u.tier === 'base' && !drawerDone) drawerDone = true;
    return {
      id: 'dk-' + u.key,
      system: 'kitchen',
      kind: makeDrawers ? 'drawers' : 'door',
      widthCm: old ? old.widthCm : u.widthCm,
      heightCm: u.tier === 'base' ? (style.baseHCm || u.heightCm) : (style.wallHCm || u.heightCm),
      tier: u.tier === 'wall' ? 'wall_low' : 'base',
      wall: u.wallIndex + 1,
      leaves: u.widthCm >= 75 ? 2 : 1,
      drawers: old ? (old.drawers || 0) : (makeDrawers ? 3 : (u.drawers || 0)),
      color: (old && old.color) || color,
      profileSystem: (old && old.profileSystem) || kitchenProfile,
      openDir: 'right',
      count: 1,
      // مكان الوحدة على الحيطة: المحرك بيرجّعه xCm/yCm، والرسم ٣D بيقرا placement —
      // من غير السطر ده كل وحدة بتوصل من غير مكان، والظل بيتحسب على NaN والشاشة بتقع.
      // x على الحيطة، والعمق من الحيطة لبرّه (صفر)، والارتفاع عن الأرض: الوحدة العلوية
      // بتقعد فوق الرخام مش على الأرض — `yCm` اللي جاي من المحرك ارتفاع مش عمق.
      placement: (old && old.placement) || {
        xCm: u.xCm || 0,
        yCm: 0,
        zCm: u.tier === 'wall' ? (u.yCm || (style.baseHCm || 85) + 4) : 0,
        rotationDeg: 0,
      }
    };
  });
}

// ===== معالج تصميم 3D — ٧ خطوات =====
// الشاشة القديمة (viewDesign) كل حاجة فيها مرة واحدة. المعالج ده بيمشي خطوة خطوة،
// وكل خطوة ليها قيمة افتراضية، فالمستخدم اللي ما يعرفش يعدّل بيطلع بتصميم شغال.
const DW_STEPS = ['dw.s1', 'dw.s2', 'dw.s3', 'dw.s4', 'dw.s5', 'dw.s6', 'dw.s7'];

function dwStyleOf(order) {
  if (!order.design || !order.design.room) {
    order.design = { ...(order.design || {}), room: newRoom({ name: 'المطبخ', widthCm: 300, depthCm: 220, heightCm: 260 }), units: [] };
  }
  if (!order.design.kitchen) {
    order.design.kitchen = { shape: 'line', lengthCm: 300, secondCm: 200, thirdCm: 150, baseHCm: 85, wallHCm: 70, marbleHCm: 4 };
  }
  return order.design.kitchen;
}

async function viewDesignWizard(orderId) {
  const order = (state.orders || []).find((o) => o.id === orderId);
  if (!order) { location.hash = '#/orders'; return; }
  const style = dwStyleOf(order);
  if (!state.dw || state.dw.orderId !== orderId) state.dw = { orderId, step: 0 };
  const step = Math.max(0, Math.min(DW_STEPS.length - 1, state.dw.step || 0));
  setHeader(t('dw.title'), `#/order/${orderId}`);
  if (disposeDesign) { try { disposeDesign(); } catch (e) { void e; } disposeDesign = null; }

  const pct = Math.round(((step + 1) / DW_STEPS.length) * 100);
  view().innerHTML = `
    <div class="card">
      <div class="row" style="align-items:center;gap:8px">
        <div class="grow"><b>${esc(t(DW_STEPS[step]))}</b>
          <div class="muted" style="font-size:12px">${esc(t('dw.of', { n: arDigits(step + 1), m: arDigits(DW_STEPS.length) }))}</div></div>
        <a class="note" href="#/order/${esc(orderId)}/design" style="white-space:nowrap">${esc(t('dw.advanced'))}</a>
      </div>
      <div style="height:6px;background:var(--line);border-radius:3px;margin-top:8px"><div style="height:6px;width:${pct}%;background:var(--accent);border-radius:3px"></div></div>
    </div>
    <div class="card" id="dwControls">${dwControlsHTML(step, style, order)}</div>
    <div id="designStage" class="d3stage" style="max-height:44vh;overflow:hidden"><canvas id="designCanvas" style="width:100%;display:block;border-radius:16px;touch-action:none"></canvas></div>
    <div class="muted" style="font-size:12px;text-align:center;margin:6px 0">${esc(t('dw.preview'))}</div>
    <div class="row" style="gap:8px">
      ${step > 0 ? `<button class="btn" id="dwBack" style="flex:1">${esc(t('dw.back'))}</button>` : ''}
      <button class="btn primary" id="dwNext" style="flex:2">${esc(step === DW_STEPS.length - 1 ? t('dw.save') : t('dw.next'))}</button>
    </div>
    <div style="height:12px"></div>`;

  const root = view();
  const stage = $('#designStage', root);
  let api = null;
  try {
    const { mountDesign } = await loadDesignModule();
    if (!stage.isConnected) return;
    api = mountDesign(root, {
      order,
      typeBar: false,
      settings: state.settings,
      labelOf: (u) => ((state.settings.systems || {})[u.system] || {}).name || u.system,
      // وحدة 3D بتبعت نسختها من التصميم ({room, savedAt}) من غير الأوضة اللي المعالج عملها
      // ومن غير المطبخ — بندمجها بدل ما نستبدل، والأوضة بتاعت المعالج ما تتمسحش.
      onChange: async (design) => {
        const mine = (order.design && order.design.room && (order.design.room.walls || []).length) ? order.design.room : null;
        const incomingWalls = (design && design.room && design.room.walls) || [];
        order.design = { ...order.design, ...design, room: mine && !incomingWalls.length ? mine : ((design && design.room) || (order.design || {}).room) };
        try { await db.put('orders', order); } catch (e) { void e; }
      },
      onUnitsChange: async () => { try { await db.put('orders', order); } catch (e) { void e; } }
    });
    disposeDesign = () => api.destroy();
    api.setMode('3d');
  } catch (e) { void e; }

  // أوسع حيطة محتاجة من الـlayout — بيتحسب في rebuild وبيستخدمه زر «+ وحدة»
  let needCm = 0;
  const rebuild = () => {
    order.design.kitchen = style;
    const ks = kitchenSettings(state.settings);
    const layout = layoutKitchen({
      shape: style.shape, lengthCm: style.lengthCm, secondCm: style.secondCm, thirdCm: style.thirdCm,
      baseHCm: style.baseHCm, wallHCm: style.wallHCm, marbleHCm: style.marbleHCm,
      fillerGapCm: ks.fillerGapCm, corner: ks.corner
    });
    // أوضة افتراضية بمقاسات الستايل: من غير حيطان، «+ وحدة» مالهاش مكان تحط فيه الفتحة.
    // عرض الأوضة = الأكبر بين طول المطبخ ومجموع عرض الوحدات على أطول حيطة — وإلا الأوضة
    // بتطلع أضيق من الشغل نفسه («الأرضية ٤٠٠ والحيطة ٣٠٠»).
    needCm = widestRunCm(layout.units);
    const roomStyle = { ...style, lengthCm: Math.max(Number(style.lengthCm) || 0, needCm) };
    // القاعدة نفسها بتتنادى وقت الضغط على «+ وحدة» كمان — لأن اللي بيوصل الزرار
    // ممكن يكون تصميم من غير الأوضة اللي اتعملت هنا.
    const ensured = ensureDesignRoom(order.design, roomStyle, t('q3.room'));
    order.design = ensured.design;
    // وحدات الـlayout + أي وحدة مصدرها فتحة في الحيطة (اللي «+ وحدة» بتضيفها).
    // من غير الدمج ده، الفتحة كانت بتتسجل والوحدة تختفي من العدد والسعر.
    const fromLayout = d3Units(layout, state.settings, order.units || [], {
      color: (order.units && order.units[0] && order.units[0].color) || '', baseHCm: style.baseHCm, wallHCm: style.wallHCm
    });
    let fromRoom = [];
    try {
      fromRoom = syncDesignUnits({ room: order.design.room, units: order.units || [] }, state.settings || {});
    } catch (e) { void e; }
    const unitsBefore = (order.units || []).length;
    order.units = mergeOpeningUnits(fromLayout, fromRoom);
    // العدد المعروض واللي في الداتابيز = نفس اللي اتحسب هنا. من غير كده الشاشة كانت
    // بتفضل على عدد الوحدات القديم، والسجل كان بيتحفظ ناقص (وحدات الفتحة بس).
    const hintEl = root.querySelector('#dwUnitHint');
    if (hintEl) hintEl.textContent = t('dw.unitsHint', { n: arDigits(order.units.length) });
    if (order.units.length !== unitsBefore) {
      const i = state.orders.findIndex((x) => x.id === order.id);
      if (i >= 0) state.orders[i] = order;
      db.put('orders', order).catch(() => {});
    }
    if (api) {
      const depth = style.shape === 'line' ? Math.max(120, Math.min(240, style.lengthCm / 2)) : Math.max(160, Math.min(260, style.secondCm || 200));
      try { api.setRoom({ widthCm: style.lengthCm, depthCm: depth, heightCm: 260 }); api.render(); } catch (e) { void e; }
    }
  };
  rebuild();

  // أزرار الخطوة: بتعدّل الستايل وتعيد الرسم فورًا
  const wire = () => {
    root.querySelectorAll('[data-dw]').forEach((b) => {
      b.onclick = () => {
        const [k, v] = [b.dataset.dw, b.dataset.dwv];
        if (k === 'shape') style.shape = v;
        else if (k === 'length') style.lengthCm = Number(v) || style.lengthCm;
        else if (k === 'len') style.lengthCm = Math.max(120, (Number(style.lengthCm) || 300) + Number(v));
        else if (k === 'baseH') style.baseHCm = Number(v) || style.baseHCm;
        else if (k === 'wallH') style.wallHCm = Number(v) || style.wallHCm;
        else if (k === 'colour') order.units = (order.units || []).map((u) => ({ ...u, color: v }));
        else if (k === 'marble') style.marbleKey = v;
        rebuild();
        render();
      };
    });
    root.querySelectorAll('[data-dwadd]').forEach((b) => {
      b.onclick = () => {
        const ok = ensureDesignRoom(order.design, { ...style, lengthCm: Math.max(Number(style.lengthCm) || 0, needCm) }, t('q3.room'));
        order.design = ok.design;
        return addDesignUnitSheet(
        { id: order.id, room: ok.room, units: order.units || [] },
        () => render(),
        async (d) => {
          order.design = { ...(order.design || {}), room: d.room };
          order.units = d.units || [];
          await db.put('orders', order);
          const i = state.orders.findIndex((x) => x.id === order.id);
          if (i >= 0) state.orders[i] = order;
        }
        );
      };
    });
    root.querySelectorAll('[data-dwnav]').forEach((b) => {
      b.onclick = () => { state.dw.step = Number(b.dataset.dwnav); render(); };
    });
  };
  const render = () => viewDesignWizard(orderId);
  wire();

  const next = $('#dwNext', root);
  if (next) next.onclick = async () => {
    if (step < DW_STEPS.length - 1) { state.dw.step = step + 1; render(); return; }
    rebuild();
    order.design.kitchen = style;
    // الحفظ من نفس دالة الأمر: الوحدة اللي اتضافت بتدخل العدد والإجمالي والتكلفة والمساحة.
    // من غير كده الأمر كان بيتحفظ بوحدات جديدة وأرقام قديمة.
    const rec = wizardOrderRecord(order, state.settings).record;
    await db.put('orders', rec);
    const i = state.orders.findIndex((o) => o.id === order.id);
    if (i >= 0) state.orders[i] = rec;
    toast(t('dw.saved'));
    location.hash = `#/order/${orderId}`;
  };
  const back = $('#dwBack', root);
  if (back) back.onclick = () => { state.dw.step = Math.max(0, step - 1); render(); };
}

/** حقول كل خطوة. كل خطوة ليها افتراضي، فـ«التالي» بيطلع تصميم شغال. */
function dwControlsHTML(step, style, order) {
  const key = DW_STEPS[step];
  const chip = (on, attrs, label) => `<button type="button" class="dpreset${on ? ' on' : ''}" ${attrs}>${esc(label)}</button>`;
  if (key === 'dw.s1') {
    return `<div class="d3presets">
      ${chip(style.shape === 'line', 'data-dw="shape" data-dwv="line"', t('dw.shapeLine'))}
      ${chip(style.shape === 'l', 'data-dw="shape" data-dwv="l"', t('dw.shapeL'))}
      ${chip(style.shape === 'u', 'data-dw="shape" data-dwv="u"', t('dw.shapeU'))}
    </div>`;
  }
  if (key === 'dw.s2') {
    return `<div class="d3presets">
      ${[200, 300, 400].map((n) => chip(Math.round(style.lengthCm) === n, `data-dw="length" data-dwv="${n}"`, `${arDigits(n)} ${t('dw.cm')}`)).join('')}
      <button type="button" class="dpreset" data-dw="len" data-dwv="-20">−</button>
      <b style="align-self:center">${esc(arDigits(Math.round(style.lengthCm)))} ${esc(t('dw.cm'))}</b>
      <button type="button" class="dpreset" data-dw="len" data-dwv="20">+</button>
    </div>`;
  }
  if (key === 'dw.s3') {
    return `<div class="d3presets">
      ${[80, 85, 90].map((n) => chip(Math.round(style.baseHCm) === n, `data-dw="baseH" data-dwv="${n}"`, `${esc(t('dw.baseH'))} ${arDigits(n)}`)).join('')}
    </div>
    <div class="d3presets">
      ${[60, 70, 80].map((n) => chip(Math.round(style.wallHCm) === n, `data-dw="wallH" data-dwv="${n}"`, `${esc(t('dw.wallH'))} ${arDigits(n)}`)).join('')}
    </div>`;
  }
  if (key === 'dw.s4') {
    const n = (order.units || []).length;
    return `<p class="muted" id="dwUnitHint" style="font-size:12px;margin:0">${esc(t('dw.unitsHint', { n: arDigits(n) }))}</p>
      <div class="d3presets">
        <button type="button" class="dpreset" data-dw="length" data-dwv="${Math.round(style.lengthCm)}">${esc(t('dw.auto'))}</button>
        <button type="button" class="dpreset" data-dwadd="1">+ ${esc(t('d3.unit'))}</button>
      </div>`;
  }
  if (key === 'dw.s5') {
    const fins = finishesOf(state.settings, ((order.units || [])[0] || {}).profileSystem || '');
    const cur = ((order.units || [])[0] || {}).color || '';
    return `<div class="colrow">${fins.map((f) => `<button type="button" class="colchip${String(f.name) === String(cur) ? ' on' : ''}" data-dw="colour" data-dwv="${esc(f.name)}">
      <span class="colsw" style="background:${esc(f.hex || '#f2f2f2')}"></span><span class="colname">${esc(finishLabel(f))}</span></button>`).join('')}</div>`;
  }
  if (key === 'dw.s6') {
    const opts = [{ key: '', name: t('dw.marbleNone') }].concat(((state.settings || {}).marbles || []).map((m) => ({ key: m.key || m.name, name: m.name })));
    return `<div class="d3presets">${opts.map((o) => chip(String(style.marbleKey || '') === String(o.key), `data-dw="marble" data-dwv="${esc(o.key)}"`, o.name)).join('')}</div>`;
  }
  // مراجعة
  const units = (order.units || []).length;
  return `<div class="sum"><span>${esc(t('dw.shape'))}</span><b>${esc(style.shape === 'line' ? t('dw.shapeLine') : style.shape === 'l' ? t('dw.shapeL') : t('dw.shapeU'))}</b></div>
    <div class="sum"><span>${esc(t('dw.length'))}</span><b>${esc(arDigits(Math.round(style.lengthCm)))} ${esc(t('dw.cm'))}</b></div>
    <div class="sum"><span>${esc(t('dw.baseH'))}</span><b>${esc(arDigits(Math.round(style.baseHCm)))} ${esc(t('dw.cm'))}</b></div>
    <div class="sum"><span>${esc(t('dw.units'))}</span><b>${esc(arDigits(units))}</b></div>
    <div class="sum"><span>${esc(t('dw.colour'))}</span><b>${esc(((order.units || [])[0] || {}).color || '—')}</b></div>`;
}

async function viewDesign(orderId, guided = false) {
  const savedOrder = state.orders.find((o) => o.id === orderId);
  const order = guided && savedOrder ? structuredClone(savedOrder) : savedOrder;
  if (!order) { location.hash = '#/orders'; return; }
  if (guided && order.invoiceId) { toast(assistantDesignText.locked); location.replace(`#/order/${orderId}`); return; }
  setHeader(t('d3.sheetTitle'), `#/order/${orderId}`);
  const original = guided ? JSON.stringify(savedOrder) : null;
  const guidePath = location.hash;
  if (guided) registerScreenDraft({ dirty: () => JSON.stringify(order) !== original });

  // ١) المطبخ الافتراضي: ٣٠٠ سم خط واحد، ومفيش شاشة إعداد قبله
  if (!order.design || !order.design.room) {
    order.design = { ...(order.design || {}), room: newRoom({ name: 'المطبخ', widthCm: 300, depthCm: 220, heightCm: 260 }), units: [] };
  }
  const style = order.design.kitchen || (order.design.kitchen = { shape: 'line', lengthCm: 300, secondCm: 200, thirdCm: 150, baseHCm: 85, wallHCm: 70, marbleHCm: 4 });
  // الافتراضي: مطبخ ٣٠٠ كامل من المحرك. الأمر اللي جاي من تصميم فيه وحدة واحدة (رسم قديم أو
  // نصّ شغل) ما يفتحش على أوضة شبه فاضية — مينا (١٨ ديسمبر): «أول ما تفتح يلاقي مطبخ كامل».
  // تصميم فيه وحدتين أو أكتر بيتحترم زي ما هو.
  if (!Array.isArray(order.units) || order.units.length < 2) {
    order.units = d3Units(layoutKitchen({ shape: style.shape, lengthCm: style.lengthCm, secondCm: style.secondCm, thirdCm: style.thirdCm, baseHCm: style.baseHCm, wallHCm: style.wallHCm, marbleHCm: style.marbleHCm, fillerGapCm: kitchenSettings(state.settings).fillerGapCm, corner: kitchenSettings(state.settings).corner }), state.settings, []);
  }

  view().innerHTML = `
    ${guided ? assistantDesignBanner : ''}
    <div class="d3presets">
      <button class="dpreset" type="button" data-preset="200">${t('d3.preset2')}</button>
      <button class="dpreset" type="button" data-preset="300">${t('d3.preset3')}</button>
      <button class="dpreset" type="button" data-preset="400">${t('d3.preset4')}</button>
    </div>
    <div class="d3size">
      <span class="d3lab">${t('d3.length')}</span>
      <button class="dsz" type="button" id="dMinus">−</button>
      <b id="dLen">${esc(Math.round(style.lengthCm))}</b>
      <button class="dsz" type="button" id="dPlus">+</button>
    </div>
    <div id="designStage" class="d3stage">
      <canvas id="designCanvas" style="width:100%;display:block;border-radius:16px;touch-action:none"></canvas>
    </div>
    <div id="dKitInfo" class="muted" style="font-size:12px;text-align:center;margin:6px 0"></div>
    <div class="d3bar">
      <div class="dbarscroll">
        <button class="dbar" type="button" id="dAddUnit">+ ${t('d3.unit')}</button>
        <button class="dbar" type="button" id="dColour">${t('d3.colour')}</button>
        <button class="dbar ic" type="button" id="dMore" aria-label="${esc(t('d3.more'))}">⋯</button>
      </div>
      <button hidden type="button" id="dHeight"></button>
      <button hidden type="button" id="dDepth"></button>
      <button class="dbar primary" type="button" id="dSave">${t('d3.save')}</button>
      <button hidden type="button" id="dMarble"></button>
      <button hidden type="button" id="dPrint"></button>
    </div>
    <div class="d3sheet" id="dSheet" hidden><div class="d3sheetin" id="dSheetIn"></div></div>
    <div class="card" id="selCard" hidden style="margin-top:10px">
      <div class="row">
        <div style="flex:1"><label>${t('d3.w')}</label><input id="selW" class="big" type="text" inputmode="decimal"></div>
        <div style="flex:1"><label>${t('d3.h')}</label><input id="selH" class="big" type="text" inputmode="decimal"></div>
      </div>
      <div class="row" style="margin-top:8px">
        <div style="flex:1"><label>${t('d3.drawers')}</label><input id="selDrawers" class="big" type="text" inputmode="decimal"></div>
        <div style="flex:1"><label>${t('d3.front')}</label><select id="selFront" class="big"><option value="door">${t('d3.frontDoor')}</option><option value="drawers">${t('d3.frontDrawers')}</option></select></div>
      </div>
      <button class="btn block big" type="button" id="selRemove">${t('d3.remove')}</button>
      <div id="typesCard" hidden>
        <div id="typeRow"></div><div id="wallRow"></div><div id="selTools"></div><div id="typeCfgBox"></div>
        <div id="shapeBox"></div><div id="shapeRow"></div><div id="shapeOpts"></div>
      </div>
    </div>`;

  const root = view();
  const stage = $('#designStage', root);
  let lastWrite = Promise.resolve();
  const storeDesign = () => (guided ? Promise.resolve() : (lastWrite = db.put('orders', order)));
  let mountDesign;
  try { ({ mountDesign } = await loadDesignModule()); } catch { if (stage.isConnected) toast(t('d3.failed')); return; }
  if (!stage.isConnected || guidePath !== location.hash) return;

  const api = mountDesign(root, {
    order,
    typeBar: false,
    settings: guided ? structuredClone(state.settings) : state.settings,
    labelOf: (u) => ((state.settings.systems || {})[u.system] || {}).name || u.system,
    onChange: async (design) => { order.design = design; try { await storeDesign(); } catch (e) { void e; } },
    onUnitsChange: async () => { try { await storeDesign(); } catch (e) { void e; } syncSel(); },
    onSelect: () => syncSel()
  });
  disposeDesign = () => api.destroy();
  api.setMode('3d');

  // ٢) إعادة بناء المطبخ من الطول والشكل
  const rebuild = async (patch = {}, keepUnits = false) => {
    Object.assign(style, patch);
    order.design.kitchen = style;
    const layout = layoutKitchen({ shape: style.shape, lengthCm: style.lengthCm, secondCm: style.secondCm, thirdCm: style.thirdCm, baseHCm: style.baseHCm, wallHCm: style.wallHCm, marbleHCm: style.marbleHCm, fillerGapCm: kitchenSettings(state.settings).fillerGapCm, corner: kitchenSettings(state.settings).corner });
    const prev = keepUnits ? order.units : [];
    order.units = d3Units(layout, state.settings, prev, { color: (order.units[0] || {}).color, baseHCm: style.baseHCm, wallHCm: style.wallHCm });
    const depth = style.shape === 'line' ? Math.max(120, Math.min(240, style.lengthCm / 2)) : Math.max(160, Math.min(260, style.secondCm || 200));
    api.setRoom({ widthCm: style.lengthCm, depthCm: depth, heightCm: 260 });
    api.render();
    const lenEl = $('#dLen', root);
    if (lenEl) lenEl.textContent = String(Math.round(style.lengthCm));
    // خلوص الحشو وزاوية الركنة: بنعرضهم لأنهم بقوا داخلين في الحساب فعلًا
    const infoEl = $('#dKitInfo', root);
    if (infoEl) {
      const parts = [];
      const filler = layout.totals.fillerCm || 0;
      if (filler > 0) parts.push(`${t('d3.fillers')} ${arDigits(layout.totals.fillerCount)} × ${arDigits(Math.round((filler / Math.max(1, layout.totals.fillerCount)) * 10) / 10)} ${t('d3.cm')}`);
      if (layout.corner) parts.push(`${t('d3.corner')} ${arDigits(layout.corner.lengthCm)}×${arDigits(layout.corner.widthCm)} · ${arDigits(layout.corner.wallAngleDeg)}° · ${t('d3.overlap')} ${arDigits(layout.corner.overlapCm)} ${t('d3.cm')}`);
      infoEl.textContent = parts.join('  ·  ');
    }
    try { await storeDesign(); } catch (e) { void e; }
  };

  // ٣) المقاس: + / −
  const step = (d) => {
    const next = Math.max(60, Math.min(900, Math.round(style.lengthCm + d)));
    if (next === style.lengthCm) return;
    rebuild({ lengthCm: next });
  };
  $('#dMinus', root).onclick = () => step(-10);
  $('#dPlus', root).onclick = () => step(10);

  // ٤) الشيتات: شكل · مقاس · لون · فتحة
  const sheet = $('#dSheet', root);
  const sheetIn = $('#dSheetIn', root);
  const closeSheet = () => { sheet.hidden = true; sheetIn.innerHTML = ''; };
  const openSheet = (html) => { sheetIn.innerHTML = html; sheet.hidden = false; };
  sheet.onclick = (e) => { if (e.target === sheet) closeSheet(); };

  // ٣) أزرار جاهزة: ٢ و٣ و٤ متر — دوسة واحدة وتبدأ
  root.querySelectorAll('[data-preset]').forEach((b) => {
    b.onclick = () => { rebuild({ lengthCm: Number(b.dataset.preset) }).catch(() => {}); };
  });

  // ٤) الارتفاع والعمق: قيم جاهزة بضغطة، مفيش حقول كتابة
  $('#dHeight', root).onclick = () => {
    openSheet(`<div class="d3presets">${[85, 90, 100].map((v) => `<button class="dpreset" type="button" data-hgt="${v}">${arDigits(v)} سم</button>`).join('')}</div>`);
    sheetIn.querySelectorAll('[data-hgt]').forEach((b) => {
      b.onclick = () => { closeSheet(); rebuild({ baseHCm: Number(b.dataset.hgt) }, true).catch(() => {}); };
    });
  };
  $('#dDepth', root).onclick = () => {
    openSheet(`<div class="d3presets">${[60, 40, 35].map((v) => `<button class="dpreset" type="button" data-dpt="${v}">${arDigits(v)} سم</button>`).join('')}</div>`);
    sheetIn.querySelectorAll('[data-dpt]').forEach((b) => {
      b.onclick = async () => {
        const d = Number(b.dataset.dpt);
        order.units = order.units.map((u) => ({ ...u, depthCm: d }));
        closeSheet();
        api.render();
        try { await storeDesign(); } catch (e) { void e; }
      };
    });
  };

  // قايمة الألوان: كل لون بكوده واسمه وصورته (لو مسجّلة)، والاختيار بيغيّر
  // المجسم في نفس اللحظة — من غير «تطبيق» ولا «حفظ». القايمة بتفضل مفتوحة
  // عشان تجرّب كذا لون ورا بعض، والمختار معلّم.
  // مكتبة الوحدات: كل نوع بضغطة، وبيتحط في آخر الحيطة الحالية فورًا
  $('#dAddUnit', root).onclick = () => {
    const all = api.types ? api.types() : [];
    const group = (test) => all.filter(test);
    const block = (title, list) => list.length ? `<div class="sheethead" style="margin-top:10px"><b style="font-size:13px">${esc(title)}</b></div>
      <div class="d3presets" style="flex-wrap:wrap">${list.map((tp) => `<button class="dpreset" type="button" data-addtype="${esc(tp.key)}" style="flex:0 0 auto;min-width:96px">${esc(tp.name)}<span class="muted" style="font-size:11px"> ${arDigits(tp.widthCm)}${tp.heightCm ? '×' + arDigits(tp.heightCm) : ''}</span></button>`).join('')}</div>` : '';
    openSheet(`
      <div class="sheethead"><b>${esc(t('d3.unit'))}</b><button class="x" type="button" id="dAddClose" aria-label="${esc(t('common.close'))}">✕</button></div>
      ${block(t('d3.gAppliances'), group((x) => !/^base_/.test(x.kind) && /fridge|washer|hob|sink|oven|hood|microwave/.test(x.kind)))}
      ${block(t('d3.gBases'), group((x) => /^base_/.test(x.kind)))}
      ${block(t('d3.gBase'), group((x) => x.tier === 'base' && !/^base_/.test(x.kind) && !/fridge|washer|hob|sink|oven|hood|microwave/.test(x.kind)))}
      ${block(t('d3.gWall'), group((x) => x.tier === 'wall_low' || x.tier === 'wall_high'))}
      ${block(t('d3.gTall'), group((x) => x.tier === 'tall'))}`);
    const cl = $('#dAddClose', sheetIn); if (cl) cl.onclick = () => closeSheet();
    sheetIn.querySelectorAll('[data-addtype]').forEach((b) => {
      b.onclick = async () => {
        api.addAt(b.dataset.addtype);
        closeSheet();
        try { api.render(); } catch (e) { void e; }
        try { await storeDesign(); } catch (e) { void e; }
      };
    });
  };

  // «المزيد»: الرخامة ورسمة العميل — الشريط يفضل بأزرار تبان كاملة على ٣٦٠ بكسل
  $('#dMore', root).onclick = () => {
    openSheet(`
      <div class="sheethead"><b>${esc(t('d3.more'))}</b><button class="x" type="button" id="dMoreClose" aria-label="${esc(t('common.close'))}">✕</button></div>
      <div class="row" style="gap:8px">
        <button class="dpreset" type="button" id="dHeightFromMore" style="flex:1">${esc(t('d3.height'))}</button>
        <button class="dpreset" type="button" id="dDepthFromMore" style="flex:1">${esc(t('d3.depth'))}</button>
      </div>
      <div class="row" style="gap:8px;margin-top:8px">
        <button class="dpreset" type="button" id="dHandleFromMore" style="flex:1">${esc(t('d3.handle'))}</button>
        <button class="dpreset" type="button" id="dMarbleFromMore" style="flex:1">${esc(t('d3.marble'))}</button>
      </div>
      <div class="row" style="gap:8px;margin-top:8px">
        <button class="dpreset" type="button" id="dPrintFromMore" style="flex:1">${esc(t('d3.customerSheet'))}</button>
      </div>`);
    const cl = $('#dMoreClose', sheetIn); if (cl) cl.onclick = () => closeSheet();
    const m = $('#dMarbleFromMore', sheetIn); if (m) m.onclick = () => $('#dMarble', root).click();
    const hg = $('#dHeightFromMore', sheetIn); if (hg) hg.onclick = () => $('#dHeight', root).click();
    const hd = $('#dHandleFromMore', sheetIn); if (hd) hd.onclick = () => openHandleSheet();
    const dp = $('#dDepthFromMore', sheetIn); if (dp) dp.onclick = () => $('#dDepth', root).click();
    const pr = $('#dPrintFromMore', sheetIn); if (pr) pr.onclick = () => { closeSheet(); $('#dPrint', root).click(); };
  };

  // المقبض: مدمج في القطاع أو نوع من الكتالوج — بيتحسب في التكلفة (قطعة لكل درفة)
  const openHandleSheet = () => {
    const list = [];
    try {
      const types = ((DESIGN_CATALOGUE.lists || {}).handles || {}).types || [];
      // اسم مختصر: كلمة واحدة تدخل في الزرار — التفاصيل تظهر تحت اللوحة
      const SHORT = { 'مقبض شباك أو باب': 'شباك', 'مقبض سحاب': 'سحاب', 'مقبض باب طويل': 'طويل', 'مقبض غائر (Flush pull)': 'غائر', 'مقبض مخفي في الشباك': 'مخفي', 'مقبض من القطاع نفسه': 'مدمج', 'مقبض كالون': 'كالون' };
      for (const h of types) list.push({ id: h.code || h.nameAr, name: SHORT[h.nameAr] || String(h.nameAr).split(' ')[0], full: h.nameAr, note: h.detailAr || '', code: h.code || '' });
    } catch (e) { /* كتالوج مش متاح */ }
    const current = (order.units[0] || {}).handleChoice || '';
    openSheet(`
      <div class="sheethead"><b>${esc(t('d3.handle'))}</b><button class="x" type="button" id="dHndClose" aria-label="${esc(t('common.close'))}">✕</button></div>
      <div class="colrow" style="padding-inline:0">
        <button class="colchip${current === INTEGRATED_HANDLE ? ' on' : ''}" type="button" data-hnd="${esc(INTEGRATED_HANDLE)}" data-full="${esc(t('d3.handleIntegrated'))}" data-note="${esc(t('d3.handleIntegratedNote'))}">
          <span class="colname">${esc(t('d3.handleInline'))}</span><span class="colcode">—</span>
        </button>
        ${list.map((h) => `<button class="colchip${current === h.id ? ' on' : ''}" type="button" data-hnd="${esc(h.id)}" data-full="${esc(h.full || h.name)}" data-note="${esc(h.note || '')}">
          <span class="colname">${esc(h.name)}</span><span class="colcode">${esc(h.code || '')}</span>
        </button>`).join('')}
      </div>
      <div class="muted" id="dHndInfo" style="font-size:11.5px;margin-top:8px;min-height:16px"></div>`);
    const cl = $('#dHndClose', sheetIn); if (cl) cl.onclick = () => closeSheet();
    const info = $('#dHndInfo', sheetIn);
    const showInfo = (b) => { if (info) info.textContent = [b.dataset.full, b.dataset.note].filter(Boolean).join(' — '); };
    sheetIn.querySelectorAll('[data-hnd]').forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.hnd;
        showInfo(b);
        order.units = order.units.map((u) => ({ ...u, handleChoice: id }));
        closeSheet();
        try { api.render(); } catch (e) { void e; }
        try { await storeDesign(); } catch (e) { void e; }
        toast(t('d3.handleSet'));
      };
    });
  };

  // الرخامة: سمك وحرف وظهر — بتتحفظ في إعدادات الورشة، وبتتحسب في الحصر والتكلفة
  $('#dMarble', root).onclick = () => {
    const spec = marbleSpec(state.settings);
    openSheet(`
      <div class="sheethead"><b>${esc(t('d3.marble'))}</b><button class="x" type="button" id="dMarClose" aria-label="${esc(t('common.close'))}">✕</button></div>
      <div class="row" style="gap:6px">
        ${[2, 3, 4, 6].map((v) => `<button class="dpreset${spec.thicknessCm === v ? ' on' : ''}" type="button" data-mth="${v}">${arDigits(v)} ${esc(t('d3.cm'))}</button>`).join('')}
      </div>
      <div class="row" style="gap:6px;margin-top:8px">
        ${MARBLE_EDGES.map((e) => `<button class="dpreset${spec.edge === e.key ? ' on' : ''}" type="button" data-medge="${esc(e.key)}">${esc(e.name)}</button>`).join('')}
      </div>
      <div class="row" style="gap:6px;margin-top:8px">
        ${[0, 10, 15, 20].map((v) => `<button class="dpreset${spec.backsplashCm === v ? ' on' : ''}" type="button" data-mspl="${v}">${v === 0 ? esc(t('d3.noSplash')) : arDigits(v) + ' ' + esc(t('d3.cm'))}</button>`).join('')}
      </div>
      <div class="sum" style="margin-top:10px"><span>${esc(t('d3.marbleNote'))}</span><span>${arDigits(spec.thicknessCm)} ${esc(t('d3.cm'))}</span></div>`);
    const cl = $('#dMarClose', sheetIn); if (cl) cl.onclick = () => closeSheet();
    const save = async (patch) => {
      state.settings.marbleSpec = { ...marbleSpec(state.settings), ...patch };
      try { await saveWorkshop(); } catch (e) { void e; }
      try { api.render(); } catch (e) { void e; }
      $('#dMarble', root).click();
    };
    sheetIn.querySelectorAll('[data-mth]').forEach((b) => { b.onclick = () => save({ thicknessCm: Number(b.dataset.mth) }); });
    sheetIn.querySelectorAll('[data-medge]').forEach((b) => { b.onclick = () => save({ edge: b.dataset.medge }); });
    sheetIn.querySelectorAll('[data-mspl]').forEach((b) => { b.onclick = () => save({ backsplashCm: Number(b.dataset.mspl) }); });
  };

  // اللون لكل جزء: سفلي · علوي · أبواب · رخامة — أي اختيار بيغيّر المجسم فورًا
  $('#dColour', root).onclick = () => {
    let target = 'base';
    const K = () => (state.settings.kitchen = state.settings.kitchen || {});
    const applyTo = async (name) => {
      if (target === 'base') {
        order.units = order.units.map((u) => ((u.tier || 'base') === 'base' ? { ...u, color: name } : u));
      } else if (target === 'wall') {
        order.units = order.units.map((u) => ((u.tier === 'wall_low' || u.tier === 'wall_high' || u.tier === 'tall') ? { ...u, color: name } : u));
      } else if (target === 'doors') {
        const fins = finishesOf(state.settings, (order.units[0] || {}).profileSystem || '');
        const f = fins.find((x) => x.name === name);
        K().panelColor = (f && f.hex) || K().panelColor;
      }
      try { api.render(); } catch (e) { void e; }
      try { await storeDesign(); } catch (e) { void e; }
    };
    const current = (order.units[0] || {}).color || '';
    const renderList = () => {
      const fins = finishesOf(state.settings, (order.units[0] || {}).profileSystem || '');
      openSheet(`
        <div class="sheethead"><b>${esc(t('d3.colour'))}</b><button class="x" type="button" id="dColClose" aria-label="${esc(t('common.close'))}">✕</button></div>
        <div class="coltargets">
          ${[['base', t('d3.tBase')], ['wall', t('d3.tWall')], ['doors', t('d3.tDoors')]].map(([k, lbl]) => `<button class="dpreset${target === k ? ' on' : ''}" type="button" data-ctarget="${k}">${esc(lbl)}</button>`).join('')}
        </div>
        <div class="colrow">
          ${fins.map((f) => {
            const on = String(f.name) === String((order.units[0] || {}).color || '');
            return `<button class="colchip${on ? ' on' : ''}" type="button" data-col="${esc(f.name)}">
              <span class="colsw" style="background:${esc(f.hex || '#f2f2f2')}">${f.photo ? `<img src="${esc(f.photo)}" alt="">` : ''}</span>
              <span class="colname">${esc(finishLabel(f))}</span>
              <span class="colcode">${esc(f.code || f.key || '')}</span>
            </button>`;
          }).join('')}
        </div>`);
      const cl = $('#dColClose', sheetIn);
      if (cl) cl.onclick = () => closeSheet();
      // اختيار الجزء: بيغيّر اللي اللون بيتطبق عليه
      sheetIn.querySelectorAll('[data-ctarget]').forEach((b) => {
        b.onclick = () => { target = b.dataset.ctarget; renderList(); };
      });
      const head = $('.coltargets', sheetIn);
      if (head) head.querySelectorAll('[data-ctarget]').forEach((b) => b.classList.toggle('on', b.dataset.ctarget === target));
      sheetIn.querySelectorAll('[data-col]').forEach((b) => {
        b.onclick = async () => {
          const name = b.dataset.col;
          order.units = order.units.map((u) => ({ ...u, color: name }));
          // الرسم فورًا — والحفظ في الخلفية
          await applyTo(name);    // الرسم يتغيّر فورًا
          renderList();           // القايمة تفضل مفتوحة والمختار معلّم
        };
      });
    };
    renderList();
    void current;
  };

  // رسمة العميل: ورقة A4 فيها الرسم بمقاساته + الألوان + الرخامة + السعر
  $('#dPrint', root).onclick = () => {
    const c = (state.customers || []).find((x) => x.id === order.customerId) || {};
    const units = order.units || [];
    const spec = marbleSpec(state.settings);
    const take = (() => { try { return marbleTakeoff(units, { ...state.settings, systems: (state.settings || {}).systems || {} }); } catch (e) { return null; } })();
    // اسم النوع بالعربي من مكتبة الوحدات نفسها (مش المفتاح الإنجليزي)
    const lib = api.types ? api.types() : [];
    const kindName = (k, w) => {
      const byKey = lib.find((x) => x.key === k);
      if (byKey) return byKey.name;
      // نفس النوع بنفس العرض الأول، وبعده أول نوع من نفس العائلة
      const same = lib.find((x) => x.kind === k && Number(x.widthCm) === Number(w));
      if (same) return same.name;
      const byKind = lib.find((x) => x.kind === k);
      if (!byKind) return k;
      return byKind.name.replace(/\s*[٠-٩0-9]+\s*$/, '').trim() || byKind.name;
    };
    // ألوان الأجزاء والمقبض في الورقة
    const baseColour = ((units.find((u) => (u.tier || 'base') === 'base') || {}).color) || '';
    const wallColour = ((units.find((u) => u.tier === 'wall_low' || u.tier === 'wall_high') || {}).color) || '';
    const panelHex = ((state.settings.kitchen || {}).panelColor) || '';
    const fins = finishesOf(state.settings, (units[0] || {}).profileSystem || '');
    const doorColour = panelHex ? ((fins.find((f) => f.hex === panelHex) || {}).name || '') : baseColour;
    const hChoice = (units[0] || {}).handleChoice || '';
    const handleName = hChoice && hChoice !== INTEGRATED_HANDLE ? hChoice : '';
    const rows = units.map((u, i) => [
      String(i + 1), kindName(u.kind || u.type || '', u.widthCm), `${Math.round(u.widthCm)} × ${Math.round(u.heightCm)}`,
      u.color || '—', u.kind === 'drawers' ? String(Number(u.drawers) || 3) : '—'
    ]);
    // صورة الرسم من الكانفس الظاهر (3D أو 2D) — العميل بيشوف اللي على الشاشة
    let shot = '';
    try {
      // نرسم المشهد قبل التصوير، ونصوّر الكانفس الظاهر فعلًا
      try { api.render(); } catch (e) { /* بنكمل */ }
      // بنصوّر الاتنين ونختار اللي فيه صورة حقيقية — الكانفس الفاضي بيرجع ~٢٠٠٠ حرف بس
      const grab = (cv) => { try { return cv && cv.toDataURL ? cv.toDataURL('image/png') : ''; } catch (e) { return ''; } };
      const a = grab(api.scene3dCanvas || null);
      const b = grab($('#designCanvas', root));
      shot = (a.length >= b.length ? a : b) || '';
      if (shot.length < 5000) shot = '';   // صورة فاضية = مفيش صورة
    } catch (e) { shot = ''; }
    const doc = printDocument({
      kind: 'quote',
      settings: state.settings,
      lang: state.docLang || getLang(),
      title: t('d3.sheetTitle'),
      meta: [
        { label: t('d3.customer'), value: c.name || '' },
        { label: t('d3.date'), value: new Date().toISOString().slice(0, 10) },
        { label: t('d3.roomSize'), value: `${Math.round(style.lengthCm)} سم` }
      ],
      head: [t('d3.no'), t('d3.kind'), t('d3.size'), t('d3.colour'), t('d3.drawers')],
      rows,
      totals: [
        { label: t('d3.unitsCount'), value: arDigits(units.length) },
        { label: t('d3.colourBase'), value: baseColour || '—' },
        { label: t('d3.colourWall'), value: wallColour || '—' },
        { label: t('d3.colourDoors'), value: doorColour || '—' },
        { label: t('d3.handleLine'), value: handleName || t('d3.handleIntegrated') },
        { label: t('d3.marbleLine'), value: take ? `${arDigits(take.totalM)} ${t('d3.metre')} · ${arDigits(spec.thicknessCm)} ${t('d3.cm')}` : '—' },
        { label: t('d3.cutouts'), value: take ? arDigits(take.cutoutCount) : '0' },
        ...(order.total ? [{ label: t('d3.price'), value: egp(order.total) }] : [])
      ],
      note: t('d3.sheetNote'),
      images: shot ? [{ src: shot }] : []
    });
    openPrintDoc(doc);
  };

  // ٥) الحفظ
  $('#dSave', root).onclick = async () => {
    order.design.kitchen = style;
    try { await storeDesign(); } catch (e) { void e; }
    if (guided) { if (original !== null && JSON.stringify(order) !== original) permitLeaving(); location.replace(`#/order/${orderId}`); return; }
    permitLeaving(); // اتحفظ: مفيش كلام ضايع، ما نسألش المستخدم تاني
    toast(t('d3.saved'));
    location.hash = `#/order/${orderId}`;
  };

  // ٧) اللمس: إصبع يدوّر، إصبعين يكبّر
  const cv = $('#designCanvas', root);
  let yaw = -48, pinch = 1, pts = new Map(), lastX = null;
  const applyZoom = () => { stage.style.transform = pinch === 1 ? '' : `scale(${pinch})`; stage.style.transformOrigin = '50% 50%'; };
  // لمسة = كارت الوحدة · سحب = لف · إصبعين = تكبير
  let tapAt = null;
  // الأحداث بتتربط على الكادر نفسه مش على كانفس معيّن: لما WebGL شغال بيظهر
  // كانفس 3D والتاني بيتخفي — والكادر بيفضل ثابت في الحالتين.
  const surface = stage || cv;
  surface.addEventListener('pointerdown', (e) => {
    pts.set(e.pointerId, e);
    lastX = e.clientX;
    tapAt = { x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId };
    try { surface.setPointerCapture(e.pointerId); } catch (err) { /* مش كل المتصفحات */ }
  });
  surface.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, e);
    if (pts.size === 1 && !api.selection) { const dx = e.clientX - lastX; lastX = e.clientX; yaw -= dx * 0.6; api.orbit(yaw); }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (!cv.dataset.p0) { cv.dataset.p0 = String(d); return; }
      const p0 = Number(cv.dataset.p0) || d;
      pinch = Math.max(0.8, Math.min(2.4, d / p0));
      applyZoom();
    }
  });
  const lift = (e) => {
    const wasSingle = pts.size === 1;
    pts.delete(e.pointerId);
    lastX = null;
    if (pts.size < 2) { cv.dataset.p0 = ''; }
    // لمسة قصيرة من غير سحب: بنختار الوحدة اللي تحت الصباع
    if (tapAt && wasSingle && e.pointerId === tapAt.id && Date.now() - tapAt.t < 700
        && Math.hypot(e.clientX - tapAt.x, e.clientY - tapAt.y) < 12) {
      const id = api.selectAt(e.clientX, e.clientY);
      syncSel();
      if (!id) toast(t('d3.tapNothing'));
    }
    tapAt = null;
  };
  surface.addEventListener('pointerup', lift);
  surface.addEventListener('pointercancel', lift);

  // ٨) الوحدة المختارة: عرض · ارتفاع · أدراج · باب/درج · حذف
  // الكارت بيتفتح من غير إعادة رسم للشاشة: أي route() هنا بيمسح الكارت من الـDOM
  // قبل ما يبان. الرسم بيتحدّث بس، والحفظ لما المستخدم يعدّل خانة.
  const syncSel = () => {
    const card = $('#selCard', root);
    if (!card) return;
    const sel = api.selection;
    const u = sel ? (order.units || []).find((x) => x.id === sel.unitId) : null;
    if (!u) {
      card.hidden = true;
      stage.style.height = '';
      try { api.render(); } catch (e) { /* الرسم مش حرج هنا */ }
      return;
    }
    stage.style.height = 'clamp(200px, 32dvh, 320px)';
    card.hidden = false;
    try { api.render(); } catch (e) { /* الرسم مش حرج هنا */ }
    const w = $('#selW', root); const h = $('#selH', root);
    const dr = $('#selDrawers', root); const fr = $('#selFront', root);
    if (w) w.value = Math.round(u.widthCm);
    if (h) h.value = Math.round(u.heightCm);
    if (dr) dr.value = Number(u.drawers) || 0;
    if (fr) fr.value = u.kind === 'drawers' ? 'drawers' : 'door';
    try { card.scrollIntoView({ block: 'nearest' }); } catch (e) { /* مش حرج */ }
  };
  $('#selW', root).onchange = () => { api.resize(Number(String($('#selW', root).value).replace(',', '.')) || 0, 0); syncSel(); };
  $('#selH', root).onchange = () => { api.resize(0, Number(String($('#selH', root).value).replace(',', '.')) || 0); syncSel(); };
  $('#selDrawers', root).onchange = async () => {
    const sel = api.selection; if (!sel) return;
    const u = (order.units || []).find((x) => x.id === sel.unitId); if (!u) return;
    u.drawers = Math.max(0, Math.min(4, Number($('#selDrawers', root).value) || 0));
    api.render(); try { await storeDesign(); } catch (e) { void e; }
  };
  $('#selFront', root).onchange = async () => {
    const sel = api.selection; if (!sel) return;
    const u = (order.units || []).find((x) => x.id === sel.unitId); if (!u) return;
    u.kind = $('#selFront', root).value === 'drawers' ? 'drawers' : 'door';
    api.render(); try { await storeDesign(); } catch (e) { void e; }
  };
  $('#selRemove', root).onclick = async () => { api.remove(); syncSel(); try { await storeDesign(); } catch (e) { void e; } };
  syncSel();
}

async function shareText(title, text) {
  try {
    if (navigator.share) { await navigator.share({ title, text }); return; }
    await navigator.clipboard.writeText(text);
    toast('اتنسخ — الصقه في واتساب');
  } catch (e) { void e; }
}

function printPaper(title, text) {
  const w = window.open('', '_blank');
  if (!w) { toast('المتصفح منع فتح نافذة الطبع'); return; }
  w.document.write(`<pre style="font-family:monospace;direction:rtl;font-size:13px;white-space:pre-wrap">${esc(title)}\n\n${esc(arDigitsKeepingPhones(arDatesInText(text)))}</pre>`);
  w.document.close(); w.focus(); w.print();
}
// ===== المخزون والمشتريات: توريد، رصيد من المستندات، بواقي قص =====
const costMethodOf = (S = {}) => (S.stockCostMethod === 'lifo' ? 'lifo' : 'fifo');

/** توزيع المخزون على الأوامر المفتوحة — مصدر واحد لشاشة المخزون وشاشة الأمر. */
function reservationsNow() {
  const S = state.settings || {};
  const open = (state.orders || []).filter((o) => o.status !== 'done');
  return allocateReservations(open, {
    reportOf: (o) => { try { return materialsOf(o).report; } catch (e) { return null; } },
    deliveries: state.deliveries || [], issues: state.issues || [], offcuts: state.offcuts || [],
    adjustments: state.adjustments || [], returns: state.returns || [],
    kerfMm: (S.bar || {}).kerfMm || 4, endTrimMm: (S.bar || {}).endTrimMm || 10
  });
}

// مستندات المخزون في مكان واحد: أي حساب رصيد بياخد نفس المجموعة بالحرف.
// قبل كده كانت ٥ أماكن بتنادي stockBalances بأقلام مختلفة، وواحد بس فيهم
// كان بيقرا التحويل بين المخازن — فتحويل مخزن ما كانش بيبان في جدول الأرصدة.
// مستندات الفلوس (فواتير · مدفوعات · مرتجعات) في مكان واحد.
// نفس عيب stockDocs: كل مكان كان بيكتب الأقلام بإيده، ولو مكان نسي المرتجعات
// بيطلع رقم مختلف عن الشاشة التانية لنفس العميل.
// مستندات الأجور والمصروفات في مكان واحد: الأجور كانت بتتمرر باسمين مختلفين
// (`wages` و`wageEntries`) والحضور بيتحوّل لفلوس في مكانين — فأي اختلاف بيطلّع
// تكلفة شهر مختلفة بين شاشة والتانية.
// رصيد المورد من مصدر واحد. قبل كده: شاشة الموردين كانت بتحسب بالمشتريات والمدفوع بس،
// وشاشة المورد والمساعد بيخصموا مرتجعات الشراء الآجلة — فرصيد المورد كان بيطلع رقمين.
// تكلفة وربح أمر الشغل من مصدر واحد: كل الشاشات بتقرا من هنا، والمستندات
// بتتجمّع جوّه مش بإيد كل شاشة. الدهان بند جوّاه بقيمة صفر لحد ما يتقرر.
// مدخلات التقارير من المصادر المشتركة — التقارير كانت بتجمع المستندات بإيدها
// في مكانين (شاشة التقارير والمساعد)، فأي مستند جديد بيتنسى في واحد منهم.
function reportDocs() {
  const b = billingDocs();
  const t = treasuryDocs();
  const st = stockDocs();
  const p = payrollDocs();
  return {
    invoices: b.invoices, payments: b.payments, returns: b.returns,
    orders: state.orders || [], expenses: p.expenses, wages: p.wages,
    purchases: state.purchases || [], supplierMoves: t.supplierMoves,
    deliveries: st.deliveries, issues: st.issues, offcuts: st.offcuts, adjustments: st.adjustments
  };
}

function orderCostOf(order) {
  const acc = accessoryDocs();
  let needs = [];
  try {
    needs = needsForItems((computeOrder(order, state.settings || {}).items) || [], state.settings || {}).rows;
  } catch (e) { void e; }
  return orderProfit({
    order,
    settings: state.settings || {},
    returns: billingDocs().returns,
    paintingBatches: state.paintings || [],
    paintingReturns: state.paintingReturns || [],
    accessoryIssues: acc.issues,
    accessoryDeliveries: acc.deliveries,
    accessoryNeeds: needs,
    // أجور الصنايعية المربوطة بالأمر بتدخل تكلفته — من غير كده الربح بيطلع أعلى من الحقيقة
    wageEntries: state.wages || []
  });
}

function supplierMovesOf(s) {
  return (state.supplierMoves || []).filter((m) => m.supplierId === s.id);
}
function supplierStOf(s) {
  return supplierStatement(s, supplierMovesOf(s));
}
function supplierBalanceOf(s) {
  return supplierReturnEffect(supplierStOf(s), state.returns || [], s.id).balance;
}

function payrollDocs() {
  return {
    workers: state.workers || [],
    wages: state.wages || [],
    attendance: state.attendance || [],
    expenses: state.expenses || [],
    settings: state.settings || {}
  };
}
/** ملخص العمال من نفس المدخلات في كل شاشة. */
function workersSum() { const d = payrollDocs(); return workersSummary(d.workers, d.wages); }
/** تكلفة الشهر (مصروفات + أجور مستحقة) — مصدر واحد. */
function overheadOf(month) { const d = payrollDocs(); return overheadForMonth({ expenses: d.expenses, wageEntries: d.wages, month }); }
/** تقرير المصروفات لشهر — نفس الدالة في كل مكان. */
function expensesOf(month) { return monthlyReport(payrollDocs().expenses, month); }

function billingDocs() {
  return {
    invoices: state.invoices || [],
    payments: state.payments || [],
    returns: state.returns || []
  };
}
/** فاتورة بعد ما يتخصم منها المدفوع والمرتجع — نفس الحساب في كل شاشة. */
function invPaid(inv) {
  const d = billingDocs();
  return withDocumentedPaid(inv, d.payments, d.returns);
}
/** أعمار الديون: نفس المدخلات في كل مكان. */
function agingOf() {
  const d = billingDocs();
  // المدفوع بيتحسب من مستندات الدفع (زي العربون) — الفاتورة المحفوظة paid = 0 لحد ما تتحدّث
  return agingReport((d.invoices || []).map((i) => invPaid(i)), d.payments, todayISO(), d.returns);
}
/** حساب العميل بالصافي (بعد المرتجعات) — مفيش مكان بيحسبه لوحده. */
function customerNet(c) {
  const d = billingDocs();
  return netCustomerOutstanding(customerAccount(c.id, state.orders || [], d.invoices, c.openingBalance, d.payments), d.returns, c.id);
}

function stockDocs(extra = {}) {
  return {
    deliveries: state.deliveries || [],
    issues: state.issues || [],
    offcuts: state.offcuts || [],
    returns: state.returns || [],
    adjustments: state.adjustments || [],
    stockTransfers: state.stockTransfers || [],
    ...extra
  };
}

// مستندات الإكسسوار من مكان واحد: استلام + صرف + تسوية.
// كل شاشة كانت بتقرأ الكتالوج بإيدها، والرقم اليدوي مايتحسبش مرتين.
function accessoryDocs() {
  return {
    deliveries: state.accessoryDeliveries || [],
    issues: state.accessoryIssues || [],
    adjustments: state.accessoryAdjustments || []
  };
}

/** تكلفة صرف مكتوب في الشاشة: مفيش بنود = «—»، صنف من غير توريد = «مش معروفة». مش صفر. */
function accCostText(lines) {
  if (!lines.length) return '—';
  const c = accessoryIssueCost(accessoryDocs(), { lines });
  return c.known ? egp(c.amount) : 'مش معروفة';
}

/**
 * شيت نص قصير: عنوان + خانة + حفظ. بديل `prompt` بتاع المتصفح — نفس الفكرة بشكل
 * البرنامج (غلاف واضح، زر إلغاء، ورسالة لو الإدخال مش مقبول).
 */
function askSheet({ title, label, value = '', placeholder = '', okText = 'حفظ', validate = null, onSave, onCancel = null }) {
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = `<div class="sheetbox">
    <h2 style="margin:0 0 10px">${esc(title)}</h2>
    <div class="field"><label>${esc(label)}</label><input id="askValue" value="${esc(value)}" placeholder="${esc(placeholder)}"></div>
    <button class="btn primary block" id="askOk">${esc(okText)}</button>
    <button class="btn block" id="askCancel" style="margin-top:8px">إلغاء</button>
  </div>`;
  document.body.appendChild(sheet);
  const close = () => sheet.remove();
  sheet.querySelector('#askCancel').onclick = () => { if (onCancel) onCancel(); close(); };
  sheet.querySelector('#askOk').onclick = async () => {
    const v = String(sheet.querySelector('#askValue').value || '');
    const problem = validate ? validate(v) : null;
    if (problem) { toast(problem); return; }
    const btn = sheet.querySelector('#askOk');
    btn.disabled = true;
    try { await onSave(v); close(); } catch (e) { btn.disabled = false; toast(e && e.message ? e.message : 'ماحصلش حفظ'); }
  };
  const inp = sheet.querySelector('#askValue');
  if (inp) { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); }
  return sheet;
}

/**
 * شيت مبلغ: عنوان + مبلغ + تاريخ + ملاحظة + حفظ. نفس أسلوب «تحصيل من عميل».
 * مفيش prompt بتاع المتصفح في البرنامج: النافذة بتغطي الشاشة، ومفيش فيها اسم ولا تاريخ ولا مراجعة.
 */
function amountSheet({ title, amountLabel = 'المبلغ (ج)', amount = '', date = todayISO(), note = '', notePlaceholder = '', onSave }) {
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = `<div class="sheetbox">
    <h2 style="margin:0 0 10px">${esc(title)}</h2>
    <div class="field"><label>${esc(amountLabel)}</label><input id="asAmount" type="text" inputmode="decimal" value="${esc(amount)}" placeholder="—"></div>
    <div class="field"><label>التاريخ</label>${dmyField('asDate', date, { target: '#asDate' })}<input id="asDate" type="hidden" value="${esc(date)}"></div>
    <div class="field"><label>ملاحظة (اختياري)</label><input id="asNote" value="${esc(note)}" placeholder="${esc(notePlaceholder)}"></div>
    <button class="btn primary block" id="asSave">حفظ</button>
    <button class="btn block" id="asCancel" style="margin-top:8px">إلغاء</button>
  </div>`;
  document.body.appendChild(sheet);
  const close = () => sheet.remove();
  sheet.querySelector('#asCancel').onclick = close;
  sheet.querySelector('#asSave').onclick = async () => {
    const amt = accQty(sheet.querySelector('#asAmount').value);
    if (amt == null || !(amt > 0)) { toast('اكتب مبلغ أكبر من صفر'); return; }
    const btn = sheet.querySelector('#asSave');
    btn.disabled = true; // ضغطة واحدة = حركة واحدة
    try {
      await onSave({ amount: amt, date: sheet.querySelector('#asDate').value || todayISO(), note: String(sheet.querySelector('#asNote').value || '').trim() });
      close();
    } catch (e) {
      btn.disabled = false;
      toast(e && e.message ? e.message : 'ماحصلش حفظ');
    }
  };
  const inp = sheet.querySelector('#asAmount');
  if (inp) inp.focus({ preventScroll: true });
  return sheet;
}

/** كمية كتبها الإنسان (بتفهم ٤٢٠٠ و ٤٫٥) — مش Number اللي بترجّع NaN وتبقى صفر. */
function accQty(v) {
  const s = String(v == null ? '' : v).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[٬,]/g, '').replace(/٫/g, '.').trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

/** تأكيد في التطبيق بدل confirm بتاع المتصفح: نفس الكلام، وأزرار بتقول اللي هيحصل. */
function confirmSheet(body, { okText = 'تمام، كمّل', cancelText = 'رجوع', danger = true } = {}) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.id = 'confirmAsk';
    d.className = 'card no-print';
    d.style.cssText = 'max-width:min(92vw,420px);width:100%;font-size:15px';
    d.innerHTML = `<p style="white-space:pre-line;margin:0 0 12px;font-size:15px;line-height:1.65">${esc(body)}</p>
      <button class="btn ${danger ? 'danger' : 'primary'} block" id="cOk">${esc(okText)}</button>
      <button class="btn block" id="cNo" style="margin-top:8px">${esc(cancelText)}</button>`;
    document.body.append(d);
    let done = false;
    const finish = (v) => { if (done) return; done = true; if (d.open) d.close(); d.remove(); resolve(v); };
    d.addEventListener('cancel', (ev) => { ev.preventDefault(); finish(false); });
    d.querySelector('#cOk').onclick = () => finish(true);
    d.querySelector('#cNo').onclick = () => finish(false);
    d.showModal();
  });
}

// المستودع اللي بيتجرد دلوقتي: الجرد بيخص مستودع واحد، والمحسوب بيتقارن برصيده هو
let countWhId = null;
function viewStock() {
  setHeader('المخزون والمشتريات', '#/shop');
  const S = state.settings;
  const psList = Object.entries(S.profileSystems || {});
  const roles = [['frame', 'حلق'], ['sash', 'درفة'], ['interlock', 'تشابك'], ['kick', 'كعب'], ['screen', 'حماية']];
  const roleLabel = (k) => roleAr(k);
  const bal = stockBalances(stockDocs());
  const whs = warehousesOf(state.warehouses || [], wid());
  if (!countWhId || !whs.some((w) => w.id === countWhId)) countWhId = MAIN_WAREHOUSE_ID;
  const cntBal = stockBalances(stockDocs({ warehouseId: countWhId }));
  const resNow = reservationsNow();
  const resAvail = reservedByGroup(resNow.rows, bal);
  const freeOffcuts = (state.offcuts || []).filter((o) => !o.usedBy);
  const os = offcutStats(state.offcuts || [], S);
  view().innerHTML = `
    <div class="card">
      <h2>توريد جديد</h2>
      <p class="muted">سجّل اللي وصل من المورد: عدد الأعواد، وزنها الفعلي، وسعرها. الوزن الفعلي هو اللي بيحسب التكلفة، مش الوزن المرجعي.</p>
      <form id="dlvf">
        <div class="row">
          <div style="flex:1"><label>المورد</label><select name="supplierId">
            <option value="">— من غير مورد —</option>
            ${(state.suppliers || []).map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}
          </select></div>
          <div style="width:150px"><label>${t('common.date')}</label>
            ${dmyField('dlv', todayISO(), { target: '#dlvDateHidden' })}
            <input type="hidden" name="date" id="dlvDateHidden" value="${todayISO()}">
          </div>
        </div>
        <div class="row">
          <div style="flex:1"><label>القطاع</label><select name="profileSystem">
            ${psList.map(([k, p]) => `<option value="${esc(k)}" ${k === S.defaultProfileSystem ? 'selected' : ''}>${esc(p.name || k)}</option>`).join('')}
          </select></div>
          <div style="flex:1"><label>الجزء</label><select name="role">
            ${roles.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}
          </select></div>
          <div style="flex:1"><label>اللون</label><input name="color" placeholder="أبيض"></div>
        </div>
        <div class="row" style="flex-wrap:wrap;gap:8px">
          <div style="flex:1 1 45%"><label>عدد الأعواد</label><input name="bars" type="text" inputmode="decimal" required></div>
          <div style="flex:1 1 45%"><label>طول العود مم (اختياري)</label><input name="barLengthMm" type="text" inputmode="decimal" placeholder="مثال: ${esc(String(((state.settings.bar || {}).lengthMm) || 6000))}"></div>
          <div style="flex:1 1 100%"><label>الوزن الفعلي كجم</label><input name="totalKg" type="text" inputmode="decimal" placeholder="وزن التوريد"></div>
        </div>
        <div class="row" style="flex-wrap:wrap;gap:8px">
          <div style="flex:1 1 45%"><label>سعر الكيلو</label><input name="pricePerKg" type="text" inputmode="decimal"></div>
          <div style="flex:1 1 45%"><label>أو سعر العود</label><input name="pricePerBar" type="text" inputmode="decimal"></div>
          <div style="width:120px"><label>${t('cur.doc')}</label><select name="currency" id="dlvCur">
            ${currenciesOf(S).map((c) => `<option value="${esc(c.code)}" ${c.base ? 'selected' : ''}>${esc(c.code)}</option>`).join('')}
          </select></div>
          <div style="flex:1"><label>الدفع</label><select name="terms">
            ${TERMS.map((t) => `<option value="${t.key}"${t.key === 'credit' ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}
          </select>
          <div class="muted" style="font-size:11px;margin-top:2px" id="dlvTermsNote">${t('dlv.termsDefault')}</div></div>
        </div>
        <div class="muted" id="dlvFxNote" style="font-size:12px;margin-top:4px"></div>
        <div class="field"><label>رقم فاتورة المورد (اختياري)</label><input name="invoiceNo"></div>
        <button class="btn primary block" type="submit">سجّل التوريد</button>
      </form>
    </div>

    <div class="card">
      <h2>أسعار الموردين</h2>
      <p class="muted">سعر المتر لكل مورد لكل قطاع، والأرخص والفرق بالنسبة — من نفس أسعار شاشة المورد.</p>
      <a class="btn block" href="#/prices">مقارنة أسعار الموردين</a>
    </div>

    <div class="card">
      <h2>رصيد مخزون القطاعات (من المستندات)</h2>
      <p class="muted">الرصيد = التوريد − الصرف لأوامر الشغل. مفيش رقم مخزّن بيتعدّل في مكانه.</p>
      ${bal.length ? `<div class="sum"><span>القطاع / الجزء / اللون</span><span>وارد · صرف · باقي</span></div>
        ${bal.map((r) => `<div class="sum">
          <span>${esc((S.profileSystems[r.profileSystem] || {}).name || r.profileSystem)} · ${esc(roleLabel(r.role))}${r.color ? ' · ' + esc(r.color) : ''}</span>
          <span>${moveNum(r.barsIn)} · ${moveNum(r.barsOut)} · <b>${moveNum(r.barsLeft)}</b> ${arPlural(r.barsLeft, ['عود', 'عودين', 'أعواد', 'عود'])}${(() => {
            const a = (resAvail || []).find((x) => x.profileSystem === r.profileSystem && x.role === r.role && (x.color || '') === (r.color || ''));
            return a && a.reserved ? ` · محجوز ${a.reserved} · متاح ${a.available}` : '';
          })()}${r.kgLeft ? ' · ' + moveNum(r.kgLeft) + ' كجم' : ''}${r.offcutMmLeft ? ' · بواقي ' + Math.round(r.offcutMmLeft / 10) + ' سم' : ''}</span>
        </div>
        ${(() => {
          const mv = stockMoves(stockDocs(), r, { tableBalance: r.barsLeft });
          if (mv.rows.length < 2) return '';
          const types = [...new Set(mv.rows.filter((x) => !x.opening).map((x) => x.type))];
          return `<details class="moves" style="margin:0 2px 8px">
            <summary class="muted" style="font-size:12px;cursor:pointer">سجل الحركة (${mv.rows.length - 1}) — آخر رصيد ${esc(moveQty(mv.closing))}</summary>
            <div class="tabs" style="margin:6px 2px">
              <button class="btn" data-mfilter="all" aria-pressed="true">الكل</button>
              ${types.map((t) => `<button class="btn" data-mfilter="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}
            </div>
            <div style="margin:0 2px 6px">
              <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px">
                <span class="muted" style="font-size:12px;width:20px">من</span>
                ${dmyField('from')}
              </div>
              <div style="display:flex;gap:6px;align-items:center">
                <span class="muted" style="font-size:12px;width:20px">لـ</span>
                ${dmyField('to')}
                <button class="btn" data-mclear style="font-size:12px">مسح</button>
              </div>
            </div>
            ${mv.balanced === false ? `<p style="color:#b00020;font-weight:700;margin:6px 2px;font-size:12px">⚠ السجل مش مطابق لرصيد الصنف: السجل بيقول ${esc(moveQty(mv.closing))} والجدول بيقول ${esc(moveQty(mv.tableBalance))}</p>` : ''}
            <div class="sum" style="font-size:12px"><span>التاريخ · النوع · المرجع</span><span>داخل · خارج · الرصيد بعد</span></div>
            ${mv.rows.map((x) => `<div class="sum mrow" data-mtype="${esc(x.type)}" data-mdate="${esc(x.date)}" style="font-size:12px"><span>${esc(moveDate(x.date))}${x.time ? ' · ' + esc(moveTime(x.time)) : ''} · ${esc(x.type)}${x.ref ? ' · ' + esc(x.ref) : ''}</span><span>داخل ${x.in ? esc(String(x.in)) : '—'} · خارج ${x.out ? esc(String(x.out)) : '—'} · <b>الرصيد ${esc(moveQty(x.balance))}</b></span></div>`).join('')}
            <button class="btn" data-mprint style="margin:6px 2px">طباعة / مشاركة</button>
          </details>`;
        })()}`).join('')}` : '<p class="muted">مفيش توريدات مسجلة لسه.</p>'}
    </div>

    ${(() => {
      // تقييم مخزون الإكسسوار بنفس قاعدة القطاعات: الكمية × متوسط التوريد،
      // والصنف اللي من غير توريد بسعر قيمته «مش معروفة» — مش صفر في الإجمالي.
      const av = accessoryValuation(accessoryDocs());
      const cat = catalogOf(S);
      const itemOf = (id) => cat.find((x) => x.id === id) || {};
      const live = av.rows.filter((r) => r.qty > 0);
      const unknown = av.unknownItems.map((id) => itemOf(id).name || id);
      return `<div class="card">
      <h2>تقييم مخزون الإكسسوار</h2>
      <p class="muted" style="margin:0 0 8px;font-size:12px">الكمية × متوسط سعر التوريد الفعلي. الصنف اللي من غير توريد بسعر قيمته مش معروفة — مابيتحسبش صفر.</p>
      ${live.length ? `<div class="sum"><span>قيمة المخزون المعروفة</span><b>${egp(av.total)}</b></div>
      <div class="sum"><span>أصناف ليها رصيد</span><b>${arDigits(live.length)}</b></div>
      ${unknown.length ? `<p style="color:#b00020;font-weight:700;font-size:12px;margin:4px 0">⚠ ${arDigits(unknown.length)} صنف من غير توريد مسجّل — قيمته مش معروفة: ${unknown.map((n) => esc(n)).join(' · ')}</p>` : ''}
      <details style="margin-top:6px">
        <summary class="muted" style="font-size:12px;cursor:pointer">التفصيل لكل صنف (${arDigits(live.length)})</summary>
        ${live.map((r) => `<div class="sum" style="font-size:12px">
          <span>${esc(itemOf(r.itemId).name || r.itemId)}</span>
          <span>${arDigits(r.qty)} ${esc(itemOf(r.itemId).unit || 'قطعة')} × ${r.avgCost == null ? 'مش معروفة' : egp(r.avgCost)} · <b>${r.value == null ? 'مش معروفة' : egp(r.value)}</b></span>
        </div>`).join('')}
      </details>` : '<p class="muted">مفيش رصيد إكسسوار مسجل لسه.</p>'}
    </div>`;
    })()}

    ${(() => {
      const method = costMethodOf(S);
      const val = stockValuation(stockDocs(), method);
      return `<div class="card">
      <h2>${t('cost.title')}</h2>
      <p class="muted" style="margin:0 0 8px;font-size:12px">${t('cost.sub')}</p>
      <div class="tabs" style="margin-bottom:8px">
        ${COST_METHODS.map((m) => `<button class="btn" data-cost="${m.key}" aria-pressed="${m.key === method}">${esc(m.name)}</button>`).join('')}
      </div>
      ${(() => {
        // مفيش مخزون متسجل خالص؟ بنقول كده بكلام — مش «٠ ج» كإنها قيمة حقيقية
        if (!val.groups.length) return `<p class="note">${t('cost.noStock')}</p>`;
        const live = val.groups.filter((g) => g.barsLeft > 0);
        const totalBars = live.reduce((a, g) => a + (Number(g.barsLeft) || 0), 0);
        // المقارنة لازم تكون بنفس التعريف: الرصيد الموجب اللي في الجدول
        const tableBars = (bal || []).filter((r) => Number(r.barsLeft) > 0).reduce((a, r) => a + (Number(r.barsLeft) || 0), 0);
        const shortRows = (bal || []).filter((r) => Number(r.barsLeft) < 0);
        const shortBars = shortRows.reduce((a, r) => a + Math.abs(Number(r.barsLeft) || 0), 0);
        return `<div class="sum"><span>${t('cost.remainingValue')}</span><b>${egp(val.totals.remainingValue)}</b></div>
      <div class="sum"><span>عدد الأصناف</span><b>${live.length}</b></div>
      <div class="sum"><span>إجمالي الكمية</span><b>${moveQty(totalBars)}</b></div>
      ${totalBars !== tableBars ? `<p style="color:#b00020;font-weight:700;font-size:12px;margin:4px 0">⚠ التقييم بيقول ${totalBars} عود وجدول الأرصدة بيقول ${tableBars} عود — مينفعش يختلفوا</p>` : ''}
      ${shortBars > 0 ? `<p class="muted" style="font-size:12px;margin:4px 0;color:var(--accent)">اتصرف ${moveQty(shortBars)} من ${shortRows.length} ${arPlural(shortRows.length, ['صنف', 'صنفين', 'أصناف', 'صنف'])} من غير رصيد — الصافي في المخزن ${moveQty(totalBars - shortBars)}</p>` : ''}
      <details style="margin-top:6px">
        <summary class="muted" style="font-size:12px;cursor:pointer">التفصيل لكل قطاع (${live.length})</summary>
        ${live.map((g) => `<div class="sum">
        <span>${esc((S.profileSystems[g.profileSystem] || {}).name || g.profileSystem)} · ${esc(roleLabel(g.role))}${g.color ? ' · ' + esc(g.color) : ''}</span>
        <span>${t('cost.row', { n: g.barsLeft, v: egp(g.remainingValue) })}</span>
      </div>`).join('')}
      </details>
      <div class="sum" style="opacity:.75"><span>${t('cost.consumedCost')}</span><span>${egp(val.totals.consumedCost)}</span></div>`;
      })()}
      ${val.totals.unknownBars ? `<div class="muted" style="font-size:12px">${t('cost.unknown', { n: val.totals.unknownBars })}</div>` : ''}
      ${val.groups.some((g) => g.shortBars) ? `<div class="muted" style="font-size:12px;color:var(--accent)">${t('cost.short')}</div>` : ''}
    </div>`;
    })()}

    ${(() => {
      const whs = warehousesOf(state.warehouses || [], wid());
      const allDocs = {
        deliveries: state.deliveries || [], issues: state.issues || [], offcuts: state.offcuts || [],
        returns: state.returns || [], adjustments: state.adjustments || [], stockTransfers: state.stockTransfers || []
      };
      const per = whs.map((w) => {
        const b = stockBalances(stockDocs({ warehouseId: w.id }));
        return { w, bars: b.reduce((a, x) => a + (Number(x.barsLeft) || 0), 0), kinds: b.filter((x) => x.barsLeft).length };
      });
      return `<div class="card">
        <h2>${t('wh.title')}</h2>
        <p class="muted" style="margin:0 0 8px;font-size:12px">${t('wh.sub')}</p>
        ${per.map((x) => `<div class="sum"><span>${esc(x.w.name)}${x.w.id === MAIN_WAREHOUSE_ID ? ' · ' + t('wh.main') : ''}</span><b>${arDigits(t('wh.count', { n: x.bars, k: x.kinds }))}</b></div>`).join('')}
        <div class="row" style="margin-top:8px">
          <input id="whName" placeholder="${t('wh.newName')}" style="flex:1">
          <button class="btn" id="whAdd">${t('wh.add')}</button>
        </div>
        ${whs.length > 1 ? `<div class="field" style="margin-top:12px"><label>${t('wh.transfer')}</label>
          <div class="row">
            <select id="wtFrom" style="flex:1">${whs.map((w) => `<option value="${esc(w.id)}">${esc(w.name)}</option>`).join('')}</select>
            <select id="wtTo" style="flex:1">${whs.map((w) => `<option value="${esc(w.id)}" ${w.id !== MAIN_WAREHOUSE_ID ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>
          </div>
          <div class="row" style="margin-top:6px">
            <select id="wtPs" style="flex:1">${Object.entries(S.profileSystems || {}).map(([k, p]) => `<option value="${esc(k)}">${esc(p.name || k)}</option>`).join('')}</select>
            <select id="wtRole" style="width:110px">${roles.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>
          </div>
          <div class="row" style="margin-top:6px">
            <input id="wtColor" placeholder="${t('wh.color')}" style="flex:1">
            <input id="wtBars" type="text" inputmode="decimal" placeholder="${t('wh.bars')}" style="width:90px">
          </div>
          <button class="btn block" id="wtSave" style="margin-top:8px">${t('wh.transferSave')}</button>
        </div>` : `<p class="muted" style="font-size:12px">${t('wh.oneOnly')}</p>`}
      </div>`;
    })()}

    <div class="card">
      <h2>تحت الحد الأدنى</h2>
      ${(() => {
        const low = lowStock(bal, S);
        return low.length
          ? low.map((l) => `<div class="sum"><span>${esc((S.profileSystems[l.profileSystem] || {}).name || l.profileSystem)} · ${esc(roleAr(l.role))}${l.color ? ' · ' + esc(l.color) : ''}</span><span>باقي ${l.barsLeft} · الحد ${l.min} · <b>ناقص ${l.short}</b></span></div>`).join('')
          : '<p class="muted">مفيش صنف تحت الحد الأدنى (الحد بيتسجل من الجرد تحت).</p>';
      })()}
    </div>

    <div class="card">
      <h2>جرد فعلي وتسوية</h2>
      <p class="muted">عدّ اللي في المخزن فعلًا. الفرق بيتسجل مستند تسوية، والرصيد بيتظبط بيه — مش بنكتب رقم على طول.</p>
      ${whs.length > 1 ? `<div class="field"><label>المستودع اللي بتعدّه</label>
        <select id="cntWh">${whs.map((w) => `<option value="${esc(w.id)}" ${w.id === countWhId ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>
        <div class="muted" style="font-size:12px">المحسوب تحت برصيد المستودع ده لوحده، عشان التحويل بين المستودعات مايتحسبش مرتين.</div>
      </div>` : ''}
      ${cntBal.length ? `<form id="cntf">
        ${cntBal.map((b, i) => `<div class="row" style="margin-bottom:8px;align-items:flex-end">
          <div style="flex:2"><label>${esc((S.profileSystems[b.profileSystem] || {}).name || b.profileSystem)} · ${esc(roleAr(b.role))}${b.color ? ' · ' + esc(b.color) : ''}</label>
            <div class="muted" style="font-size:12px">المحسوب ${b.barsLeft}</div></div>
          <div style="width:80px"><label>المعدود</label><input data-cnt="${i}" type="text" inputmode="decimal" value="${b.barsLeft}"></div>
          <div style="width:80px"><label>حد أدنى</label><input data-min="${i}" type="text" inputmode="decimal" value="${minOf(S, b) || ''}" placeholder="—"></div>
        </div>`).join('')}
        <div class="field" style="margin-top:8px"><label>السبب (اختياري)</label><input id="cntReason" placeholder="جرد شهري، تالف، فرق عد..."></div>
        <button class="btn primary block" type="submit">احفظ الجرد والتسوية</button>
      </form>` : '<p class="muted">مفيش أصناف في المخزون لسه.</p>'}
      ${(() => { const lc = lastCount(state.counts || []); return lc ? `<div class="muted" style="font-size:12px;margin-top:6px">آخر جرد: ${esc(arDate(lc.date))} · ${lc.lines.length} صنف</div>` : ''; })()}
    </div>

    <div class="card">
      <h2>بواقي القص (البواكي)</h2>
      <p class="muted">كل باقة باقية من أمر شغل بتنفع لأمر تاني بنفس القطاع والجزء واللون، وبتتعرض الأول في أمر الشراء قبل أي عود جديد. الباقة اللي أقل من الحد ما تتسجلش.</p>
      <div class="field"><label>أقل طول باقة يتسجل (سم)</label>
        <input id="offMin" type="text" inputmode="decimal" value="${Math.round(minOffcutMm(S) / 10)}">
        <div class="muted" style="font-size:12px">الافتراضي ٥٠ سم — رقم في إعداداتك، مش مثبت في البرنامج.</div></div>
      <div class="sum"><span>باقات متاحة</span><b>${esc(os.free)}</b></div>
      <div class="sum"><span>إجمالي أطوالها</span><span>${Math.round(os.totalMm / 10)} سم</span></div>
      <div class="sum"><span>اتستخدمت قبل كده</span><span>${esc(os.used)}</span></div>
      ${freeOffcuts.length ? freeOffcuts
        .sort((a, b) => b.lengthMm - a.lengthMm)
        .map((o) => `<div class="sum"><span>${esc((S.profileSystems[o.profileSystem] || {}).name || o.profileSystem)} · ${esc(roleAr(o.role))}${o.color ? ' · ' + esc(o.color) : ''}<br><span class="muted" style="font-size:12px">${o.orderId ? 'من أمر ' + esc(String(o.orderId).slice(-6)) + ' · ' : ''}${esc(o.date || '')}</span></span><span>${Math.round(o.lengthMm / 10)} سم</span></div>`).join('')
        : '<p class="muted">مفيش بواقي متاحة.</p>'}
      ${(state.offcuts || []).filter((o) => o.usedBy).length ? `<p class="muted" style="font-size:12px">فيه ${(state.offcuts || []).filter((o) => o.usedBy).length} باقة اتستخدمت في أوامر تانية.</p>` : ''}
    </div>
    <div style="height:12px"></div>`;

  const root = view();
  const offMinEl = $('#offMin', root);
  if (offMinEl) offMinEl.onchange = async () => {
    const cm = num(offMinEl.value);
    S.cut = S.cut || {};
    S.cut.minOffcutMm = cm > 0 ? Math.round(cm * 10) : 500;
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast(`أقل باقة ${Math.round(S.cut.minOffcutMm / 10)} سم`);
    viewStock();
  };
  const cntWhSel = $('#cntWh', root);
  if (cntWhSel) cntWhSel.onchange = () => { countWhId = cntWhSel.value || MAIN_WAREHOUSE_ID; viewStock(); };
  const cntForm = $('#cntf', root);
  if (cntForm) cntForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const lines = [];
    cntBal.forEach((b, i) => {
      const el = root.querySelector(`[data-cnt="${i}"]`);
      const minEl = root.querySelector(`[data-min="${i}"]`);
      // الحد الأدنى بيتكتب بس لو المستخدم عدّله — حفظ الجرد مش بيمسحه
      if (minEl) {
        const before = (S.stock && S.stock.min ? S.stock.min[`${b.profileSystem}|${b.role || 'frame'}`] : null);
        const now = String(minEl.value == null ? '' : minEl.value).trim();
        if (now !== '' && Number(now) !== Number(before == null ? 0 : before)) setMin(S, b, now);
      }
      // الخانة الفاضية مش بتدخل الجرد خالص (مش صفر)
      if (el && String(el.value == null ? '' : el.value).trim() !== '') {
        lines.push({ profileSystem: b.profileSystem, role: b.role, color: b.color, counted: el.value });
      }
    });
    const count = countRecord({ date: todayISO(), lines, warehouseId: countWhId });
    // السبب بيتسجل على مستند الجرد وعلى كل تسوية ناتجة عنه — عشان الحركة تبقى مفهومة بعد شهر
    const reason = String((root.querySelector('#cntReason') || {}).value || '').trim();
    if (reason) count.note = reason;
    count.workshopId = wid();
    await db.put('counts', count);
    state.counts = [...(state.counts || []), count];
    const adj = adjustmentsFromCount(count, cntBal).map((a) => ({ ...a, workshopId: wid() }));
    for (const a of adj) await db.put('adjustments', a);
    state.adjustments = [...(state.adjustments || []), ...adj];
    await saveWorkshop();
    await db.saveSettings(S);
    toast(adj.length ? `اتسجل ${adj.length} تسوية` : 'الجرد مطابق — مفيش تسوية');
    viewStock();
  });
  const whAdd = root.querySelector('#whAdd');
  if (whAdd) whAdd.onclick = async () => {
    const name = (root.querySelector('#whName') || {}).value || '';
    if (!name.trim()) { toast(t('wh.needName')); return; }
    const rec = warehouseRecord({ name, workshopId: wid() });
    await db.put('warehouses', rec);
    state.warehouses = [...(state.warehouses || []), rec];
    toast(t('wh.added'));
    viewStock();
  };
  const wtSave = root.querySelector('#wtSave');
  if (wtSave) wtSave.onclick = async () => {
    const doc = stockTransferRecord({
      fromId: (root.querySelector('#wtFrom') || {}).value,
      toId: (root.querySelector('#wtTo') || {}).value,
      date: todayISO(),
      lines: [{
        profileSystem: (root.querySelector('#wtPs') || {}).value,
        role: (root.querySelector('#wtRole') || {}).value,
        color: (root.querySelector('#wtColor') || {}).value || '',
        bars: num((root.querySelector('#wtBars') || {}).value) || 0
      }]
    });
    const problems = transferProblems(doc);
    if (problems.length) { toast(t('wh.p.' + problems[0])); return; }
    // مينفعش نحول أكتر من اللي في المستودع المصدر
    const src = stockBalances(stockDocs({ warehouseId: doc.fromId }));
    const line = doc.lines[0];
    const have = (src.find((x) => x.profileSystem === line.profileSystem && x.role === line.role && (x.color || '') === (line.color || '')) || {}).barsLeft || 0;
    if (line.bars > have) { toast(t('wh.notEnough', { n: have })); return; }
    doc.workshopId = wid();
    await db.put('stockTransfers', doc);
    state.stockTransfers = [...(state.stockTransfers || []), doc];
    toast(t('wh.moved', { n: transferBars(doc) }));
    viewStock();
  };
  root.querySelectorAll('[data-cost]').forEach((b) => {
    b.onclick = async () => {
      S.stockCostMethod = b.dataset.cost === 'lifo' ? 'lifo' : 'fifo';
      await saveWorkshop();
      await db.saveSettings(S);
      toast(t('cost.saved'));
      viewStock();
    };
  });
  const curSel = $('#dlvCur', root);
  const fxNote = $('#dlvFxNote', root);
  const showFx = () => {
    if (!curSel || !fxNote) return;
    const code = curSel.value;
    if (code === BASE_CODE) { fxNote.textContent = ''; return; }
    const c = currencyOf(S, code);
    const rate = rateOf(S, code);
    fxNote.textContent = rate > 0
      ? `${t('cur.docNote')}: ١ ${code} = ${egp(rate)}`
      : t('cur.noRate');
  };
  if (curSel) { curSel.addEventListener('change', showFx); showFx(); }
  // «نقدي» بيطلّع فلوس من الخزنة: لازم يبان المبلغ والرصيد اللي بعده قبل الحفظ
  const termsSel = root.querySelector('#dlvf select[name="terms"]');
  const termsNote = $('#dlvTermsNote', root);
  const cashAccount = () => {
    const ledger = treasuryLedger(S, treasuryDocs());
    const id = defaultAccountId(S);
    return ledger.accounts.find((a) => a.id === id) || ledger.accounts[0] || { balance: 0 };
  };
  const draftAmount = () => {
    try {
      const f = new FormData($('#dlvf', root));
      const rec = deliveryRecord({
        supplierId: f.get('supplierId') || null, date: f.get('date'),
        profileSystem: f.get('profileSystem'), role: f.get('role'),
        color: String(f.get('color') || '').trim() || DEFAULT_COLOUR,
        bars: f.get('bars'), barLengthMm: f.get('barLengthMm'),
        totalKg: f.get('totalKg'), pricePerKg: f.get('pricePerKg'), pricePerBar: f.get('pricePerBar'),
        terms: f.get('terms'), invoiceNo: f.get('invoiceNo')
      });
      return Number(rec.amount) || 0;
    } catch (e) { return 0; }
  };
  const paintTerms = () => {
    if (!termsSel || !termsNote) return;
    if (termsSel.value !== 'cash') { termsNote.textContent = t('dlv.termsDefault'); termsNote.style.color = ''; termsNote.style.fontWeight = ''; return; }
    const amount = draftAmount();
    const after = Math.round((cashAccount().balance - amount) * 100) / 100;
    if (!(amount > 0)) { termsNote.textContent = t('dlv.cashPending'); termsNote.style.color = ''; termsNote.style.fontWeight = ''; return; }
    const before = egp(cashAccount().balance);
    // كل جزء في سطر لوحده: النص الطويل في عمود ضيق بيكسر «ج» عن رقمها مهما ظبطت الاتجاه
    const lines = (after < 0 ? t('dlv.cashShort', { a: egp(amount), b: egp(after), c: before })
      : t('dlv.cashPreview', { a: egp(amount), b: egp(after), c: before })).split('\n');
    termsNote.innerHTML = lines.map((ln, i) => `<div style="white-space:nowrap">${i === 0 && after < 0 ? '⚠ ' : ''}${esc(ln)}</div>`).join('');
    termsNote.style.color = after < 0 ? '#b00020' : '';
    termsNote.style.fontWeight = after < 0 ? '700' : '';
    termsNote.style.fontSize = after < 0 ? '12px' : '';
  };
  if (termsSel) {
    termsSel.addEventListener('change', paintTerms);
    for (const el of root.querySelectorAll('#dlvf input[name="bars"], #dlvf input[name="totalKg"], #dlvf input[name="pricePerKg"], #dlvf input[name="pricePerBar"]')) {
      el.addEventListener('input', paintTerms);
    }
    paintTerms();
  }
  $('#dlvf', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const code = String(f.get('currency') || BASE_CODE);
    const rate = rateOf(S, code);
    let perKg = f.get('pricePerKg');
    let perBar = f.get('pricePerBar');
    let fx = null;
    if (code !== BASE_CODE) {
      if (!(rate > 0)) { toast(t('cur.noRate')); return; }
      const kIn = pnum(perKg) > 0 ? Number(perKg) : 0;
      const bIn = pnum(perBar) > 0 ? Number(perBar) : 0;
      perKg = kIn > 0 ? toBase(kIn, code, S) : '';
      perBar = bIn > 0 ? toBase(bIn, code, S) : '';
      fx = { code, rate, pricePerKg: kIn || null, pricePerBar: bIn || null };
    }
    const rec = deliveryRecord({
      supplierId: f.get('supplierId') || null,
      date: f.get('date'), profileSystem: f.get('profileSystem'), role: f.get('role'),
      color: String(f.get('color') || '').trim() || DEFAULT_COLOUR,
      bars: f.get('bars'), barLengthMm: f.get('barLengthMm'),
      totalKg: f.get('totalKg'), pricePerKg: perKg, pricePerBar: perBar,
      terms: f.get('terms'), invoiceNo: f.get('invoiceNo')
    });
    if (fx) { rec.fx = fx; rec.amountFx = rec.amount > 0 ? Math.round((rec.amount / fx.rate) * 100) / 100 : 0; }
    if (!(rec.bars > 0)) { toast('اكتب عدد الأعواد'); return; }
    if (rec.terms === 'cash' && rec.amount > 0) {
      const after = Math.round((cashAccount().balance - rec.amount) * 100) / 100;
      if (after < 0 && !await confirmSheet(t('dlv.cashWarn', { a: egp(rec.amount), b: egp(after), c: egp(cashAccount().balance) }))) return;
    }
    rec.workshopId = wid();
    // التوريد بينزل على المستودع الرئيسي للفرع (التحويل بينقل بين المستودعات بعد كده)
    rec.warehouseId = (f.get('warehouseId') || '') || MAIN_WAREHOUSE_ID;
    await db.put('deliveries', rec);
    state.deliveries = [...(state.deliveries || []), rec];
    // الفاتورة بتتسجل على المورد: آجل = علينا، نقدي = علينا ودفعناه
    if (rec.supplierId && rec.amount > 0) {
      const base = { supplierId: rec.supplierId, date: rec.date, amount: rec.amount, note: rec.invoiceNo || 'توريد', workshopId: wid() };
      const purchase = { ...base, id: `mv-${Date.now().toString(36)}p`, kind: 'purchase' };
      await db.put('supplierMoves', purchase);
      state.supplierMoves = [...(state.supplierMoves || []), purchase];
      if (rec.terms === 'cash') {
        const paid = { ...base, id: `mv-${Date.now().toString(36)}q`, kind: 'payment' };
        await db.put('supplierMoves', paid);
        state.supplierMoves = [...state.supplierMoves, paid];
      }
    }
    // الوزن الفعلي بيتحدّث على القطاع (وزن العود ÷ طوله)
    const ps = (S.profileSystems || {})[rec.profileSystem];
    if (ps && rec.kgPerM > 0) {
      ps.weights = { ...(ps.weights || {}), [rec.role]: rec.kgPerM };
      ps.barWeights = { ...(ps.barWeights || {}), [rec.role]: rec.kgPerBar };
      ps.weightsSource = 'delivery';
      ps.weightsNote = `وزن فعلي من توريد ${rec.date}`;
      await saveWorkshop();
      await db.saveSettings(S);
    }
    toast('اتسجل التوريد');
    viewStock();
  });
}

// ===== أمر الشراء + قايمة الزجاج + خريطة القص لأمر شغل =====
function viewBuy(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) { location.hash = '#/orders'; return; }
  setHeader('الشراء والقص', `#/order/${orderId}`);
  const S = state.settings;
  const report = materialsReport(order, S);
  const plan = planOrder(report, {
    deliveries: state.deliveries || [], issues: state.issues || [], offcuts: state.offcuts || [],
    returns: state.returns || [], adjustments: state.adjustments || [], kerfMm: (S.bar || {}).kerfMm || 4, endTrimMm: (S.bar || {}).endTrimMm || 10
  });
  const suppliers = state.suppliers || [];
  const prices = {};
  for (const p of state.supplierPrices || []) prices[`${p.supplierId}|${p.profileSystem}|${p.role}`] = p;
  // توزيع النواقص على الأرخص: أسعار الموردين المسجلة بس، ومن غير أي سعر متخترع
  const split = cheapestSplit({
    needs: plan.rows, suppliers, prices: state.supplierPrices || [],
    profiles: S.profileSystems || {}, settings: S
  });
  const po = purchaseOrder(plan, { suppliers, prices, assignment: order.poAssignment || {} });
  const assigned = order.poAssignment || {};
  const choices = (plan.rows || [])
    .filter((r) => Number(r.barsToBuy) > 0)
    .map((r) => needSupplierOptions({ need: r, suppliers, prices: state.supplierPrices || [], profiles: S.profileSystems || {}, settings: S, assignedId: assigned[`${r.profileSystem}|${r.role || 'frame'}`] || null }));
  const pricedChoices = choices.filter((c) => c.options.length);
  const assignedTotal = pricedChoices.reduce((a, c) => a + (c.assignedAmount != null ? c.assignedAmount : c.cheapestAmount || 0), 0);
  const cheapestTotal = pricedChoices.reduce((a, c) => a + (c.cheapestAmount || 0), 0);
  const savingVsAssigned = Math.round((assignedTotal - cheapestTotal) * 100) / 100;
  // كلفة العود من الحصر نفسه (مش من حساب كلي): بنقارن بند ببند، والبند اللي كلفته مش معروفة مايتعرضش
  const costPerBar = {};
  for (const g of report.groups || []) {
    const b = Number(g.bars) || 0;
    if (b > 0 && g.cost != null) costPerBar[`${g.profileSystem}|${g.role}|${g.color || ''}`] = g.cost / b;
  }
  const costOf = (c) => {
    const k = `${c.profileSystem}|${c.role}|${c.color || ''}`;
    const per = costPerBar[k] != null ? costPerBar[k] : null;
    return per != null && c.bars > 0 ? Math.round(per * c.bars * 100) / 100 : null;
  };
  // المطلوب من كتالوج الإكسسوارات لأمر الشغل ده (بنود الوحدات + ألواح الزجاج)
  let accNeed = { rows: [], cost: 0, shortCount: 0 };
  try {
    const comp = computeOrder(order, S);
    accNeed = needsForItems(comp.items || [], S);
  } catch (e) { void e; }
  const gl = glassList(report);
  const cm = cutMap(report, {
    kerfMm: (S.bar || {}).kerfMm, endTrimMm: (S.bar || {}).endTrimMm, minOffcutMm: (S.bar || {}).minOffcutMm
  });
  const issued = (state.issues || []).find((i) => i.orderId === orderId);
  // الإكسسوار: الرصيد من مستنداته (مش الرقم اليدوي في الكتالوج)، والصرف مستند واحد للأمر
  const accDocs = accessoryDocs();
  const accBal = new Map(accessoryBalances(accDocs).map((b) => [b.itemId, b.left]));
  // بند ٩٧: المصروف بيتجمع من **كل** مستندات الصرف (كل صرف مستند بمعرّف فريد)
  const accIssuedMap = accessoryIssuedForOrder(accDocs.issues || [], orderId);
  const accIssuedDocs = (accDocs.issues || []).filter((i) => i.orderId === orderId);
  const accIssued = accIssuedDocs.length ? accIssuedDocs[accIssuedDocs.length - 1] : null;
  const accIssuedQty = (id) => (accIssuedMap.has(id) ? accIssuedMap.get(id) : null);
  view().innerHTML = `
    <div class="card">
      <h2>النواقص = المطلوب − (المخزون + بواقي القص)</h2>
      ${plan.rows.length ? plan.rows.map((r) => `<div class="sum">
        <span>${esc(r.profileName || '')} · ${esc(r.roleName)}${r.color ? ' · ' + esc(r.color) : ''}</span>
        <span>${r.pieces} قطعة · من البواقي ${r.offcutsUsed} · مطلوب ${r.barsNeeded} · من المخزون ${r.barsFromStock} · <b>يتشرى ${r.barsToBuy}</b></span>
      </div>`).join('') : '<p class="muted">مفيش قطع في الأمر ده.</p>'}
      <div class="sum"><span>الإجمالي</span><b>${plan.totals.barsToBuy} عود</b></div>
      ${(() => {
        const need = (plan.rows || []).reduce((a, r) => a + Math.max(0, Number(r.barsNeeded) - Number(r.barsFromStock || 0)), 0);
        if (!(need > 0)) return '';
        return `<p style="color:#b00020;font-size:12px;margin:6px 0">⚠ المخزون مش كفاية: ناقص ${need} ${arPlural(need, ['عود', 'عودين', 'أعواد', 'عود'])}. الصرف هيسجّل الرصيد بالسالب لحد ما التوريد يوصل.</p>`;
      })()}
      <div class="row" style="margin-top:10px">
        <button class="btn" id="issueBtn">${issued ? 'حدّث صرف المخزون' : 'اخصم من المخزون (صرف)'}</button>
        <button class="btn" id="offcutBtn">سجّل بواقي القص</button>
        <button class="btn" id="printBtn">طباعة</button>
      </div>
      ${issued ? `<p class="muted">اتصرف للأمر ده في ${esc(arDate(issued.date))}: ${issued.lines.map((l) => `${esc(roleAr(l.role))} ${l.bars}`).join(' · ')}</p>` : ''}
    </div>

    <div class="card" id="accIssueCard">
      <h2>صرف الإكسسوار (اختياري)</h2>
      <p class="muted" style="margin:0 0 8px">البنود اللي الأمر محتاجها. الخانة دي <b>كمية إضافية</b>: كل صرف بيتسجل مستند جديد لوحده، والمصروف بيتجمع.</p>
      ${accNeed.rows.length ? accNeed.rows.map((r) => {
        const left = accBal.has(r.id) ? accBal.get(r.id) : 0;
        const done = accIssuedQty(r.id) || 0;
        const short = Math.round((r.qty - done - left) * 100) / 100;
        return `<div style="border-top:1px solid var(--line);padding:8px 0">
          <div class="sum"><span>${esc(r.name)}${r.code ? ' · ' + esc(r.code) : ''}</span>
            <span>مطلوب ${arDigits(r.qty)} ${esc(r.unit)} · اتصرف ${arDigits(done)} · متاح ${arDigits(left)}${short > 0 ? ` · <span class="badge warn">ناقص ${arDigits(short)}</span>` : ''}</span></div>
          <div class="field" style="margin:6px 0 0"><label style="font-size:12px">الكمية الإضافية (${esc(r.unit)})</label>
            <input data-accqty="${esc(r.id)}" inputmode="decimal" value="" placeholder="سيبها فاضية = مفيش صرف جديد"></div>
        </div>`;
      }).join('') : '<p class="muted">مفيش أصناف إكسسوار مربوطة بالأمر ده. اربط أصناف الكتالوج ببنود التكلفة من شاشة الإكسسوارات.</p>'}
      ${accNeed.rows.length ? `<div class="sum" id="accIssueCostLine"><span>تكلفة الصرف بمتوسط التوريد</span><b>${accCostText([])}</b></div>
      <button class="btn block" id="accIssueBtn" style="margin-top:8px">صرف الإكسسوار (إضافة)</button>` : ''}
      ${accIssuedDocs.length ? `<p class="muted">اتصرف للأمر ده على ${esc(accIssuedDocs.length)} مستند · آخرهم ${esc(moveDate(accIssued.date))}: ${[...accIssuedMap.entries()].map(([id, q]) => `${esc((accNeed.rows.find((r) => r.id === id) || {}).name || '')} ${arDigits(q)}`).join(' · ')}</p>` : ''}
    </div>

    <div class="card">
      <h2>أمر شراء لكل مورد</h2>
      ${po.orders.length ? po.orders.map((o) => {
        const sup = suppliers.find((s) => s.id === o.supplierId) || {};
        return `<div style="border-top:1px solid #e6eceb;padding:8px 2px">
          <div class="sum"><span>${esc(sup.name || 'من غير مورد')}</span><b>${o.bars} عود${o.amount ? ' · ' + egp(o.amount) : ''}</b></div>
          ${o.lines.map((l) => `<div class="sum"><span>${esc(l.profileName || '')}${l.code ? ' (' + esc(l.code) + ')' : ''} · ${esc(l.roleName)}${l.color ? ' · ' + esc(l.color) : ''}</span>
            <span>${l.barsToBuy} عود × ${esc(l.barLengthMm / 10)} سم${l.pricePerBar ? ' · ' + egp(l.pricePerBar) : ' · السعر مش متسجل'}</span></div>`).join('')}
        </div>`;
      }).join('') : '<p class="muted">مفيش نواقص — المخزون والبواقي كافيين.</p>'}
      <p class="muted">${esc(po.note)}</p>
      ${po.orders.length ? `<div class="field"><label>سعر المورد لكل قطاع (مرة واحدة)</label><p class="muted">السعر بيتسجل من شاشة المورد.</p></div>` : ''}
    </div>

    <div class="card">
      <h2>توزيع النواقص على الأرخص</h2>
      <p class="muted">لكل بند: المورد اللي سعر المتر عنده أقل (سعر العود ÷ طول العود، أو سعر الكيلو × وزن المتر). الأرقام من أسعارك المسجلة في شاشة المورد.</p>
      ${split.orders.length ? split.orders.map((o) => `<div style="border-top:1px solid #e6eceb;padding:8px 2px">
        <div class="sum"><span>${esc(o.supplierName || 'من غير مورد')}</span><b>${arDigits(o.bars)} عود${o.amount ? ' · ' + egp(o.amount) : ''}</b></div>
        ${o.lines.map((l) => `<div class="sum"><span>${esc(l.profileName)} · ${esc(l.roleName || l.role)}${l.color ? ' · ' + esc(l.color) : ''}</span>
          <span>${arDigits(l.bars)} عود · ${egp(l.perM)}/م${l.pricePerBar ? ' · ' + egp(l.pricePerBar) + ' للعود' : ''}</span></div>`).join('')}
      </div>`).join('') : '<p class="muted">مفيش سعر مورد مسجّل للنواقص دي — سجّل أسعار الموردين وشوف الفرق.</p>'}
      ${split.unpriced.length ? `<p class="muted">${arDigits(split.unpriced.length)} بند من غير سعر عند أي مورد: ${split.unpriced.map((r) => esc(`${r.profileName || r.profileSystem} · ${r.roleName || roleAr(r.role)}`)).join(' · ')}</p>` : ''}
      ${split.total > 0 ? `<div class="sum"><span>إجمالي التوزيع</span><b>${egp(split.total)}</b></div>` : ''}
      ${split.saving > 0 ? `<div class="sum"><span>الفرق عن الأغلى</span><b>${egp(split.saving)} · ${arDigits(split.savingPct)}٪</b></div>` : ''}
      ${split.orders.length ? `<button class="btn block" id="applySplit" style="margin-top:10px">${Object.keys(order.poAssignment || {}).length ? 'حدّث أمر الشراء على الأرخص' : 'طبّق التوزيع على أمر الشراء'}</button>` : ''}
      ${Object.keys(order.poAssignment || {}).length ? `<button class="btn block" id="resetSplit" style="margin-top:6px">رجّع التوزيع التلقائي</button>` : ''}
    </div>

    <div class="card">
      <h2>الإكسسوارات والزجاج المطلوب</h2>
      <p class="muted">من كتالوج الإكسسوارات: الكمية اللي الأمر محتاجها، المخزون اللي عندك، والناقص.</p>
      ${accNeed.rows.length ? accNeed.rows.map((r) => `<div class="sum">
        <span>${esc(r.name)}${r.code ? ' · ' + esc(r.code) : ''}</span>
        <span>${arDigits(r.qty)} ${esc(r.unit)}${(() => { const left = accBal.has(r.id) ? accBal.get(r.id) : 0; return left > 0 ? ' · مخزون ' + arDigits(left) : ''; })()}${(() => { const left = accBal.has(r.id) ? accBal.get(r.id) : 0; const sh = Math.round((r.qty - left) * 100) / 100; return sh > 0 ? ` · <span class="badge warn">ناقص ${arDigits(sh)}</span>` : ' · <span class="badge">متاح</span>'; })()}</span>
      </div>`).join('') : '<p class="muted">مفيش أصناف مربوطة بالأمر ده. اربط أصناف الكتالوج ببنود التكلفة (مفصلة، مقبض، نوع زجاج) من شاشة الإكسسوارات.</p>'}
      ${accNeed.cost > 0 ? `<div class="sum"><span>تكلفة المطلوب</span><b>${egp(accNeed.cost)}</b></div>` : ''}
      <a class="btn block" href="#/accessories" style="margin-top:8px">كتالوج الإكسسوارات والزجاج</a>
    </div>

    <div class="card">
      <h2>قايمة الزجاج</h2>
      ${gl.rows.length ? gl.rows.map((g) => `<div class="sum"><span>${esc(g.name)}</span><span>${esc(g.wCm)} × ${esc(g.hCm)} سم · ${g.qty} قطعة · ${g.areaM2} م²</span></div>`).join('') : '<p class="muted">مفيش زجاج في الأمر.</p>'}
      ${gl.totalAreaM2 ? `<div class="sum"><span>إجمالي الزجاج</span><b>${gl.totalAreaM2} م²</b></div>` : ''}
    </div>

    <div class="card" id="poAllCard">
      <h2>${t('poAll.title')}</h2>
      <p class="muted" style="margin:0 0 8px">${t('poAll.note')}</p>
      ${(() => {
        const pre = purchaseLinesFromOrder(order, S);
        if (!pre.count) return `<p class="muted">${t('po.empty')}</p>`;
        const groups = [['profile', t('poAll.profiles')], ['glass', t('poAll.glass')], ['accessory', t('poAll.accessories')]];
        return groups.map(([k, label]) => {
          const rows = pre.lines.filter((l) => (l.kind || 'profile') === k);
          if (!rows.length) return '';
          return `<div style="border-top:1px solid var(--line);padding:8px 0">
            <div class="sum"><span><b>${esc(label)}</b></span><span>${arDigits(rows.length)} ${t('poAll.lines')}</span></div>
            ${rows.map((l) => `<div class="sum"><span>${esc(l.label || l.profileSystem || '')}</span><span>${arDigits(l.qty)} ${esc(l.unit)}</span></div>`).join('')}
          </div>`;
        }).join('');
      })()}
      <div class="field" style="margin-top:8px"><label>${t('poAll.supplier')}</label>
        <select id="poAllSupplier"><option value="">${t('poAll.noSupplier')}</option>
          ${(state.suppliers || []).map((sp) => `<option value="${esc(sp.id)}">${esc(sp.name || '')}</option>`).join('')}
        </select>
      </div>
      <button class="btn primary block" id="makePoAll">${t('poAll.make')}</button>
    </div>

    <div class="card" id="supplierCompare">
      <h2>${t('sup.compareTitle')}</h2>
      ${pricedChoices.length ? pricedChoices.map((c) => `<div style="border-top:1px solid var(--line);padding:8px 0">
        <div class="sum"><span><b>${esc(c.profileName)} · ${esc(c.roleName || roleAr(c.role))}${c.color ? ' · ' + esc(c.color) : ''}</b></span><span style="white-space:nowrap">${t('sup.bars', { n: arDigits(c.bars) })}</span></div>
        ${c.options.map((o) => `<div class="sum"><span>${esc(o.supplierName || '')}${o.cheapest ? ` <span class="badge">${t('sup.cheapest')}</span>` : ''}${c.assignedId === o.supplierId ? ` <b>· ${t('sup.chosen')}</b>` : ''}</span>
          <span>${egp(o.amount)}${o.perBar ? ` · ${t('sup.perBar', { p: egp(o.perBar) })}` : ''}${o.diffAmount > 0 ? ` · +${egp(o.diffAmount)} (+${t('sup.pct', { n: arDigits(o.diffPct) })})` : ''}</span></div>`).join('')}
        ${c.unpriced.map((u) => `<div class="sum"><span>${esc(u.supplierName || '')}</span><span class="muted">${t('sup.priceMissing')}</span></div>`).join('')}
        ${(() => {
          const cc = costOf(c);
          if (cc == null || c.bars <= 0 || c.cheapestPerBar == null) return '';
          const perBarCost = Math.round((cc / c.bars) * 100) / 100;
          const diffBar = Math.round((c.cheapestPerBar - perBarCost) * 100) / 100;
          const diffAll = Math.round(diffBar * c.bars * 100) / 100;
          return `<div class="sum"><span>${t('sup.costPerBar')}</span><span>${egp(perBarCost)}</span></div>
            <div class="sum"><span>${t('sup.buyPerBar')}</span><span>${egp(c.cheapestPerBar)}</span></div>
            <div class="sum"><span>${t('sup.diffOnBars', { n: arDigits(c.bars) })}</span><b>${egp(diffAll)}</b></div>`;
        })()}
        ${c.savingVsAssigned > 0 ? `<div class="sum"><span>${t('sup.savingVsChosen')}</span><b>${egp(c.savingVsAssigned)} · ${t('sup.pct', { n: arDigits(c.savingPctVsAssigned) })}</b></div>` : ''}
        ${c.cheapestId && c.assignedId !== c.cheapestId ? `<button class="btn block" data-pickcheap="${esc(c.key)}" style="margin-top:6px">${t('sup.pickCheapest')}</button>` : ''}
      </div>`).join('') : `<p class="muted">${t('sup.noSuppliers')}</p>`}
      ${savingVsAssigned > 0 ? `<div class="sum" style="margin-top:8px"><span>${t('sup.savingVsChosen')}</span><b>${egp(savingVsAssigned)}</b></div>` : ''}

    </div>
    <div class="card" id="supplyCard">
      <h2>${t('po.title')}</h2>
      <p class="muted" style="margin:0 0 8px">${t('po.note')}</p>
      ${(() => {
        const mine = (state.purchaseRequests || []).filter((r) => r.orderId === orderId);
        return mine.length ? mine.map((r) => `<div style="border-top:1px solid var(--line);padding:8px 0">
          <div class="sum"><span>${esc(arDate(r.date))} · ${r.lines.length} ${t('po.lines')}</span><b>${r.total == null ? t('po.priceUnknown') : egp(r.total)}</b></div>
          ${r.lines.map((l) => `<div class="sum"><span>${esc(l.name)}${l.code ? ' · ' + esc(l.code) : ''}</span><span>${arDigits(l.qty)} ${esc(l.unit)}${l.price == null ? ' · ' + t('po.priceUnknown') : ' · ' + egp(l.price)}</span></div>`).join('')}
          ${r.note ? `<div class="muted" style="font-size:12px">${esc(r.note)}</div>` : ''}
        </div>`).join('') : `<p class="muted">${t('po.none')}</p>`;
      })()}
      <button class="btn primary block" id="makePo" style="margin-top:8px">${t('po.make')}</button>
    </div>

    <div class="card">
      <h2>خريطة القص (${cm.count} عود · هالك ${cm.wastePct}٪)</h2>
      ${cm.bars.slice(0, 60).map((b) => `<div class="sum"><span>${esc(b.group)} · عود ${b.index} · ${esc(b.method || '')}</span><span>${b.pieces.map((p) => Math.round(p / 10)).join(' · ')} سم · هالك ${b.wastePct}٪${b.offcutUsableMm >= 30 ? ' · باقي ' + Math.round(b.offcutUsableMm / 10) + ' سم' : ''}</span></div>`).join('')}
      ${cm.count > 60 ? `<p class="muted">وفيه ${cm.count - 60} عود كمان — بتطلع في الطباعة كاملة.</p>` : ''}
      <a class="btn block" href="#/order/${esc(orderId)}/cut" style="margin-top:8px">الرسمة الكاملة في قايمة القص</a>
    </div>
    <div style="height:12px"></div>`;

  const root = view();
  root.querySelectorAll('[data-pickcheap]').forEach((b) => {
    b.onclick = async () => {
      const key = b.dataset.pickcheap;
      const c = choices.find((x) => x.key === key);
      if (!c || !c.cheapestId) return;
      order.poAssignment = { ...(order.poAssignment || {}), [key]: c.cheapestId };
      await db.put('orders', order);
      toast(t('sup.pickCheapest'));
      viewBuy(orderId);
    };
  });
  const applySplit = $('#applySplit', root);
  if (applySplit) applySplit.onclick = async () => {
    if ((split.orders || []).length > 1) {
      const list = split.orders.map((o) => t('sup.splitLine', { name: o.supplierName || '-', bars: arDigits(o.bars), amount: egp(o.amount) })).join('\n');
      if (!await confirmSheet(t('sup.splitAsk', { n: arDigits(split.orders.length), list, saving: egp(split.saving || 0) }))) return;
    }
    order.poAssignment = split.assignment || {};
    await db.put('orders', order);
    toast('أمر الشراء اتوزّع على الأرخص');
    viewBuy(orderId);
  };
  const resetSplit = $('#resetSplit', root);
  if (resetSplit) resetSplit.onclick = async () => {
    delete order.poAssignment;
    await db.put('orders', order);
    toast('رجع التوزيع التلقائي');
    viewBuy(orderId);
  };
  $('#issueBtn', root).onclick = async () => {
    const shortBars = (plan.rows || []).reduce((a, r) => a + Math.max(0, Number(r.barsNeeded) - Number(r.barsFromStock || 0)), 0);
    if (shortBars > 0 && !window.confirm(`المخزون مش كفاية: ناقص ${shortBars} ${arPlural(shortBars, ['عود', 'عودين', 'أعواد', 'عود'])}. الصرف هيسجّل الرصيد بالسالب لحد ما التوريد يوصل. متأكد؟`)) return;
    // بنصرف الفرق بس: اللي الخطة بتطلبه ناقص اللي اتصرف قبل كده لنفس الأمر
    const alreadyIssued = issuedForOrder(state.issues || [], orderId);
    const newLines = issueLinesFromPlan(plan, alreadyIssued);
    if (!newLines.length) { toast('الأمر ده اتصرف له كل اللي محتاجه'); return; }
    const rec = issueRecord({
      orderId, orderLabel: `${order.customer && order.customer.name ? order.customer.name + ' · ' : ''}${order.date || ''}`,
      date: todayISO(), lines: newLines, warehouseId: MAIN_WAREHOUSE_ID
    });
    rec.workshopId = wid();
    await db.put('issues', rec);
    state.issues = upsertIssue(state.issues || [], rec);
    // البواكي اللي الخطة حسبتها بتتعلّم مستخدمة بالأمر ده، فما تتعرضش لأمر تاني
    const usedIds = (plan.rows || []).flatMap((r) => r.offcutIds || []);
    if (usedIds.length) {
      const before = new Map((state.offcuts || []).map((o) => [o.id, o]));
      const after = markOffcutsUsed(state.offcuts || [], usedIds, orderId, todayISO());
      for (const o of after) {
        if (before.get(o.id) !== o) await db.put('offcuts', o);
      }
      state.offcuts = after;
    }
    // باقي الباقات المستخدمة بيرجع للمخزون كباقة أصغر (بدل ما يضيع)
    for (const d of plan.offcutRemainders || []) {
      const rec = offcutRecord({ profileSystem: d.profileSystem, role: d.role, color: d.color, lengthMm: d.lengthMm, orderId: null, date: todayISO(), warehouseId: MAIN_WAREHOUSE_ID });
      rec.remainderOf = d.remainderOf || null;
      await db.put('offcuts', rec);
      state.offcuts = [...(state.offcuts || []), rec];
    }
    toast(usedIds.length ? `اتصرف من المخزون · اتستخدم ${usedIds.length} باقة` : 'اتصرف من المخزون');
    viewBuy(orderId);
  };
  const accIssueBtn = $('#accIssueBtn', root);
  if (accIssueBtn) {
    const inputs = [...root.querySelectorAll('[data-accqty]')];
    const readLines = () => {
      const lines = [];
      let bad = false;
      for (const inp of inputs) {
        const q = accQty(inp.value);
        if (q == null) continue;
        if (!(q > 0)) { bad = true; continue; }
        const r = accNeed.rows.find((x) => x.id === inp.dataset.accqty) || {};
        lines.push({ itemId: inp.dataset.accqty, qty: q, unit: r.unit || '' });
      }
      return { lines, bad };
    };
    const drawCost = () => {
      const el = $('#accIssueCostLine', root);
      if (!el) return;
      const { lines } = readLines();
      el.querySelector('b').textContent = accCostText(lines);
    };
    inputs.forEach((inp) => { inp.oninput = drawCost; inp.onchange = drawCost; });
    accIssueBtn.onclick = async () => {
      const { lines, bad } = readLines();
      if (bad) { toast('فيه كمية مش رقم — راجعها (أو سيب الخانة فاضية)'); return; }
      if (!lines.length) { toast('مفيش بنود مختارة — سيب الخانة فاضية لو مش هتصرف'); return; }
      const short = lines.filter((l) => l.qty > (accBal.get(l.itemId) || 0));
      if (short.length) {
        const txt = short.map((l) => {
          const r = accNeed.rows.find((x) => x.id === l.itemId) || {};
          return `${r.name || ''}: متاح ${accBal.get(l.itemId) || 0} من ${l.qty}`;
        }).join(' · ');
        if (!window.confirm(`المخزون مش كفاية (${txt}). الصرف هيسجّل الرصيد بالسالب لحد ما التوريد يوصل. متأكد؟`)) return;
      }
      const rec = accessoryIssueRecord({
        orderId,
        orderLabel: `${order.customer && order.customer.name ? order.customer.name + ' · ' : ''}${order.date || ''}`,
        date: todayISO(), lines
      });
      rec.workshopId = wid();
      await db.put('accessoryIssues', rec);
      state.accessoryIssues = appendAccessoryIssue(state.accessoryIssues || [], rec);
      toast(t('acc.issueAdded'));
      viewBuy(orderId);
    };
  }
  // أمر شراء واحد مجمّع: قطاعات + زجاج + إكسسوار
  const makePoAll = $('#makePoAll');
  if (makePoAll) makePoAll.onclick = async () => {
    if (makePoAll.disabled) return;
    makePoAll.disabled = true; // ضغطة واحدة = مستند واحد
    const supId = ($('#poAllSupplier') || {}).value || '';
    const rec = purchaseFromOrder(order, S, { supplierId: supId });
    if (!rec.lines.length) { makePoAll.disabled = false; toast(t('po.empty')); return; }
    rec.workshopId = wid();
    await db.put('purchaseRequests', rec);
    state.purchaseRequests = [...(state.purchaseRequests || []), rec];
    toast(t('poAll.saved'));
    viewBuy(orderId);
  };
  // طلب شراء للمورد من الزجاج والإكسسوار الناقص
  const makePo = $('#makePo');
  if (makePo) makePo.onclick = async () => {
    const rec = supplyRequest({ orderId, needs: accNeed, glass: gl, supplierId: '' });
    if (!rec.lines.length) { toast(t('po.empty')); return; }
    rec.workshopId = wid();
    await db.put('purchaseRequests', rec);
    state.purchaseRequests = [...(state.purchaseRequests || []), rec];
    toast(t('po.saved'));
    viewBuy(orderId);
  };
  $('#offcutBtn', root).onclick = async () => {
    const drafts = offcutsToRecord(cm.bars, report.groups, S, { orderId, date: todayISO() });
    const made = drafts.map((d) => {
      const rec = offcutRecord({ profileSystem: d.profileSystem, role: d.role, color: d.color, lengthMm: d.lengthMm, orderId, date: todayISO(), warehouseId: MAIN_WAREHOUSE_ID });
      rec.barLengthMm = d.barLengthMm;
      rec.workshopId = wid();
      return rec;
    });
    if (!made.length) { toast(`مفيش بواقي ≥ ${Math.round(minOffcutMm(S) / 10)} سم في الأمر ده`); return; }
    for (const r of made) await db.put('offcuts', r);
    state.offcuts = [...(state.offcuts || []), ...made];
    toast(`اتسجل ${made.length} باقة`);
    viewBuy(orderId);
  };
  $('#printBtn', root).onclick = () => window.print();
}
// ===== مرتجع بيع: مستند بيقلّل اللي على العميل وبيرجّع الأعواد لو الوحدة اتفكّت =====
function viewSaleReturn(invoiceId) {
  const inv = state.invoices.find((i) => i.id === invoiceId);
  if (!inv) { location.hash = '#/invoices'; return; }
  setHeader('مرتجع بيع', `#/invoice/${invoiceId}`);
  const S = state.settings;
  const left = returnableOfInvoice(inv, state.returns || []);
  const done = returnedOfInvoice(state.returns || [], invoiceId);
  const mine = (state.returns || []).filter((r) => r.kind === 'sale' && r.invoiceId === invoiceId);
  // لون الأعواد الراجعة: من لون الوحدة اللي في الأمر نفسه — مش «أبيض» على طول
  const orderOfInv = (state.orders || []).find((o) => o.id === inv.orderId);
  const unitColours = [...new Set(((orderOfInv && orderOfInv.units) || []).map((u) => String(u.color || '').trim()).filter(Boolean))];
  const colourDefault = unitColours[0] || DEFAULT_COLOUR;
  const firstSystem = Object.keys(S.profileSystems || {})[0] || '';
  const colourChoices = [...new Set([...unitColours, ...finishesOf(S, firstSystem).map((f) => f.name).filter(Boolean)])];
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>فاتورة ${esc(inv.number)}</span><b>${egp(inv.total)}</b></div>
      ${Number(inv.taxAmount) > 0 ? `<div class="sum"><span>${t('inv.taxLine', { r: arDigits(inv.taxRate) })}</span><span>${egp(inv.taxAmount)}</span></div>` : ''}
      <div class="sum"><span>اترجّع قبل كده</span><span>${egp(done)}</span></div>
      <div class="sum"><span>الباقي اللي ينفع يترجع</span><b>${egp(left)}</b></div>
      ${left <= 0 ? '<p class="muted">الفاتورة دي اترجعت بالكامل.</p>' : `
      <form id="retf" class="no-print">
        <div class="row">
          <div style="flex:1"><label>${t('ret.grossAmount')}</label><input name="amount" type="text" inputmode="decimal" step="0.01" min="0.01" max="${left}" value="${left}" required></div>
          <div style="flex:1"><label>التاريخ</label>${dmyField('dmydate7', todayISO(), { target: '#dmydate7' })}<input id="dmydate7" type="hidden" name="date" value="${todayISO()}"></div>
        </div>
        <div class="field"><label>${t('ret.cashAsk')}</label><select name="refund">
          <option value="account">${t('ret.cashNo')}</option>
          <option value="cash">${t('ret.cashYes')}</option>
        </select>
          <div class="muted" style="font-size:12px;margin-top:4px">${t('ret.cashNote')}</div>
        </div>
        <div class="field"><label>${t('ret.method')}</label><select name="method">
          ${methods(S).map((m) => `<option value="${esc(m.key)}">${esc(m.name)}</option>`).join('')}
        </select></div>
        <div class="field"><label>السبب</label><input name="reason" placeholder="مقاس غلط، عيب، إلغاء..."></div>
        <div class="field"><label>أعواد رجعت للمخزون (لو الوحدة اتفكّت)</label>
          <div class="row">
            <div style="flex:1"><select name="profileSystem">
              ${Object.entries(S.profileSystems || {}).map(([k, p]) => `<option value="${esc(k)}">${esc(p.name || k)}</option>`).join('')}
            </select></div>
            <div style="flex:1"><select name="role">
              <option value="frame">حلق</option><option value="sash">درفة</option><option value="interlock">تشابك</option>
            </select></div>
            <div style="flex:1"><input name="color" list="retColours" value="${esc(colourDefault)}" placeholder="${t('ret.colour')}" aria-label="${t('ret.colour')}"></div>
            <div style="width:90px"><input name="bars" type="text" inputmode="decimal" placeholder="عدد"></div>
          </div>
          <datalist id="retColours">${colourChoices.map((c) => `<option value="${esc(c)}"></option>`).join('')}</datalist>
          <div class="muted" style="font-size:12px;margin-top:4px">${t('ret.colourNote')}</div>
        </div>
        <div class="muted" role="status" id="returnTaxPreview" style="white-space:pre-line;line-height:1.7"></div>
        <button class="btn primary block" type="submit">سجّل المرتجع</button>
      </form>`}
    </div>
    <div class="card">
      <h2>مرتجعات الفاتورة</h2>
      ${mine.length ? mine.map((r) => `<div class="sum"><span>${esc(arDate(r.date))} · ${esc(r.reason || 'مرتجع')} · ${r.refund === 'cash' ? t('ret.tagCash') : t('ret.tagAccount')}${(r.restock || []).length ? ' · رجّع ' + r.restock.map((x) => x.bars).join('+') + ' عود' : ''}${r.taxAppliedFromInvoice || Number(r.taxAmount) > 0 ? ' · ' + t('ret.paperSplit', { base:egp(r.taxBase ?? (Number(r.amount)-Number(r.taxAmount))), vat:egp(r.taxAmount), r:arDigits(r.taxRate || inv.taxRate) }) : ''}</span><b>${egp(r.amount)}</b></div>`).join('') : '<p class="muted">مفيش مرتجعات على الفاتورة دي.</p>'}
    </div>
    <button class="btn block no-print" id="returnPrint">${t('ret.print')}</button>`;
  $('#returnPrint').onclick=()=>window.print();
  const root = view();
  const f = $('#retf', root);
  if (!f) return;
  const amountField=f.elements.namedItem('amount');
  const preview=$('#returnTaxPreview',root), submit=f.querySelector('button[type=submit]');
  // تلات سطور قصيرة بدل سطر طويل بيتقطع: آخر «ج» كانت بتقع لوحدها في سطر
  const totals=rt=>[
    t('ret.splitBase',{v:egp(rt.base)}),
    t('ret.splitVat',{v:egp(rt.amount)}),
    t('ret.splitGross',{v:egp(rt.gross)})
  ].join('\n');
  const paint=()=>{
    const rt=grossReturnTax(inv,amountField.value,mine);
    submit.disabled=!rt||!!rt.legacyMismatch;
    preview.textContent=rt?.legacyMismatch?t('ret.reviewLegacy'):rt?totals(rt):'';
  };
  amountField.addEventListener('input',paint);paint();
  f.addEventListener('submit', async (e) => {
    e.preventDefault();if(submit.disabled)return;
    const fd = new FormData(f), workshop=wid(), priorPath=location.hash;
    const enteredAmount=amountField.value;
    const bars=num(f.elements.namedItem('bars').value)||0;
    const requested=grossReturnTax(inv,enteredAmount,mine);
    if(!requested||requested.legacyMismatch)return;
    if(!await confirmSheet(totals(requested)+'\n'+t('ret.confirmSave')))return;
    submit.disabled=true;
    try{
      const rec=await db.commitSaleReturn(invoiceId,(fresh,prior)=>{
        if(!fresh||!inWs(fresh)||workshop!==wid()||priorPath!==location.hash||isLocked()||!canAccess(session.role,`/return/sale/${invoiceId}`))return null;
        const rt=grossReturnTax(fresh,enteredAmount,prior.filter(inWs));
        if(!rt||rt.legacyMismatch||JSON.stringify(rt)!==JSON.stringify(requested))return null;
        const row=saleReturnRecord({invoiceId,orderId:fresh.orderId,customerId:fresh.customerId,date:fd.get('date'),
          method:fd.get('method'),reason:fd.get('reason'),refund:fd.get('refund'),
          lines:[{name:`مرتجع فاتورة ${fresh.number}`,qty:1,amount:rt.gross}],
          restock:bars>0?[{profileSystem:fd.get('profileSystem'),role:fd.get('role'),color:String(fd.get('color')||'').trim()||'أبيض',bars}]:[]});
        row.workshopId=workshop;row.taxBase=rt.base;row.taxRate=rt.rate;row.taxAppliedFromInvoice=rt.applied;row.taxAmount=rt.amount;
        if(row.refund==='cash')row.accountId=defaultAccountId(S);
        return row;
      });
      if(wid()!==workshop||location.hash!==priorPath)return;
      if(!rec){preview.textContent=t('ret.changed');return;}
      await loadAll();toast('اتسجل المرتجع');viewSaleReturn(invoiceId);
    }catch{preview.textContent=t('ret.failed');}finally{submit.disabled=false;}
  });
}

// ===== مرتجع شراء: أعواد بترجع للمورد =====
function viewPurchaseReturn(supplierId) {
  const s = (state.suppliers || []).find((x) => x.id === supplierId);
  if (!s) { location.hash = '#/suppliers'; return; }
  setHeader('مرتجع شراء', `#/supplier/${supplierId}`);
  const S = state.settings;
  const mine = (state.returns || []).filter((r) => r.kind === 'purchase' && r.supplierId === supplierId);
  view().innerHTML = `
    <div class="card">
      <h2>مرتجع لمورد: ${esc(s.name)}</h2>
      <form id="pretf">
        <div class="row">
          <div style="flex:1"><label>القطاع</label><select name="profileSystem">
            ${Object.entries(S.profileSystems || {}).map(([k, p]) => `<option value="${esc(k)}">${esc(p.name || k)}</option>`).join('')}
          </select></div>
          <div style="flex:1"><label>الجزء</label><select name="role">
            <option value="frame">حلق</option><option value="sash">درفة</option><option value="interlock">تشابك</option>
          </select></div>
        </div>
        <div class="row">
          <div style="flex:1"><label>اللون</label><input name="color" placeholder="أبيض"></div>
          <div style="flex:1"><label>عدد الأعواد</label><input name="bars" type="text" inputmode="decimal" required></div>
          <div style="flex:1"><label>سعر العود</label><input name="pricePerBar" type="text" inputmode="decimal"></div>
        </div>
        <div class="row">
          <div style="flex:1"><label>التاريخ</label>${dmyField('dmydate8', todayISO(), { target: '#dmydate8' })}<input id="dmydate8" type="hidden" name="date" value="${todayISO()}"></div>
          <div style="flex:1"><label>التسوية</label><select name="terms">
            <option value="credit">آجل — بيقلّل اللي علينا</option>
            <option value="cash">نقدي — المورد رجّع الفلوس</option>
          </select></div>
        </div>
        <div class="field"><label>السبب</label><input name="reason" placeholder="عيب في العود، مقاس غلط..."></div>
        <button class="btn primary block" type="submit">سجّل مرتجع الشراء</button>
      </form>
      <p class="muted">المرتجع بيطلّع الأعواد من المخزون، وآجله بيقلّل رصيد المورد.</p>
    </div>
    <div class="card">
      <h2>مرتجعات المورد</h2>
      ${mine.length ? mine.map((r) => `<div class="sum"><span>${esc(arDate(r.date))} · ${esc(r.reason || 'مرتجع')} · ${r.terms === 'cash' ? 'نقدي' : 'آجل'}</span><b>${r.amount != null ? egp(r.amount) : 'السعر مش متسجل'}</b></div>`).join('') : '<p class="muted">مفيش مرتجعات.</p>'}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  $('#pretf', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const bars = num(fd.get('bars')) || 0;
    if (!(bars > 0)) { toast('اكتب عدد الأعواد'); return; }
    const rec = purchaseReturnRecord({
      supplierId, date: fd.get('date'), terms: fd.get('terms'), reason: fd.get('reason'),
      lines: [{
        profileSystem: fd.get('profileSystem'), role: fd.get('role'),
        color: String(fd.get('color') || '').trim() || 'أبيض',
        bars, pricePerBar: fd.get('pricePerBar')
      }]
    });
    rec.workshopId = wid();
    await db.put('returns', rec);
    state.returns = [...(state.returns || []), rec];
    toast('اتسجل مرتجع الشراء');
    viewPurchaseReturn(supplierId);
  });
}
// ===== فواتير الشراء: مستند المورد اللي بيدخل المخزون =====
function viewPurchases() {
  setHeader(t('pur.title'), '#/shop');
  const S = state.settings;
  const list = purchasesSummary(state.purchases || []);
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>${t('pur.count')}</span><b>${list.count}</b></div>
      <div class="sum"><span>${t('pur.total')}</span><b>${list.total == null ? t('pur.someNoPrice') : egp(list.total)}</b></div>
      <div class="sum"><span>${t('pur.bars')}</span><span>${list.bars}</span></div>
      <a class="btn primary block" href="#/purchase/new" style="margin-top:8px">${t('pur.new')}</a>
    </div>
    <div class="list">
      ${list.invoices.length ? list.invoices.map((i) => {
        const sup = (state.suppliers || []).find((s) => s.id === i.supplierId) || {};
        return `<a class="item" href="#/purchase/${esc(i.id)}">
          <div class="grow"><div class="name">${t('inv.no', { n: esc(i.number || '—') })} · ${esc(sup.name || t('pur.noSupplier'))}</div>
          <div class="sub">${esc(arDate(i.date))} · ${t('pur.barsCount', { n: i.bars })} · ${i.terms === 'cash' ? t('pur.cash') : t('pur.credit')}</div></div>
          <b>${i.amount == null ? t('common.notRecorded') : egp(i.amount)}</b>
        </a>`;
      }).join('') : `<div class="empty">${t('pur.empty')}</div>`}
    </div>
    <div style="height:12px"></div>`;
}

function viewPurchaseNew() {
  setHeader('فاتورة شراء جديدة', '#/purchases');
  const S = state.settings;
  const roles = [['frame', 'حلق'], ['sash', 'درفة'], ['interlock', 'تشابك'], ['kick', 'كعب'], ['screen', 'حماية']];
  const line = (i, v = {}) => `<div style="border:1px solid #e6eceb;border-radius:10px;padding:8px;margin-bottom:8px" data-line="${i}">
    <div class="row">
      <div style="flex:1.4"><label>القطاع</label><select data-lf="profileSystem" data-i="${i}">
        ${Object.entries(S.profileSystems || {}).map(([k, p]) => `<option value="${esc(k)}" ${k === (v.profileSystem || S.defaultProfileSystem) ? 'selected' : ''}>${esc(p.name || k)}</option>`).join('')}
      </select></div>
      <div style="flex:1"><label>الجزء</label><select data-lf="role" data-i="${i}">
        ${roles.map(([k, n]) => `<option value="${k}" ${k === (v.role || 'frame') ? 'selected' : ''}>${esc(n)}</option>`).join('')}
      </select></div>
      <div style="width:90px"><label>اللون</label><input data-lf="color" data-i="${i}" value="${esc(v.color || 'أبيض')}"></div>
    </div>
    <div class="row" style="margin-top:6px">
      <div style="flex:1"><label>أعواد</label><input data-lf="bars" data-i="${i}" type="text" inputmode="decimal"></div>
      <div style="flex:1"><label>وزن كجم</label><input data-lf="totalKg" data-i="${i}" type="text" inputmode="decimal" placeholder="اختياري"></div>
      <div style="flex:1"><label>سعر الكيلو</label><input data-lf="pricePerKg" data-i="${i}" type="text" inputmode="decimal" placeholder="—"></div>
      <div style="flex:1"><label>أو سعر العود</label><input data-lf="pricePerBar" data-i="${i}" type="text" inputmode="decimal" placeholder="—"></div>
    </div>
  </div>`;
  view().innerHTML = `
    <form id="pif">
      <div class="card">
        <div class="row">
          <div style="flex:1"><label>المورد</label><select name="supplierId">
            <option value="">— من غير مورد —</option>
            ${(state.suppliers || []).map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}
          </select></div>
          <div style="width:130px"><label>التاريخ</label>${dmyField('dmydate9', todayISO(), { target: '#dmydate9' })}<input id="dmydate9" type="hidden" name="date" value="${todayISO()}"></div>
        </div>
        <div class="row">
          <div style="flex:1"><label>رقم فاتورة المورد</label><input name="supplierInvoiceNo"></div>
          <div style="flex:1"><label>الدفع</label><select name="terms">
            <option value="credit">آجل</option><option value="cash">نقدي</option>
          </select></div>
        </div>
      </div>
      <div class="card">
        <h2>السطور</h2>
        <div id="lines">${line(0)}${line(1)}</div>
        <button type="button" class="btn block" id="addLine">+ سطر</button>
        <p class="muted">كل سطر بيدخل المخزون كتوريد. لو السعر مش مسجّل، الفاتورة بتقول «مش متسجل» ومش بتخترع رقم.</p>
      </div>
      <div class="field"><label>ملاحظة</label><input name="note"></div>
      <button class="btn primary block" type="submit">حفظ الفاتورة</button>
    </form>
    <div style="height:12px"></div>`;
  const root = view();
  let count = 2;
  $('#addLine', root).onclick = () => {
    $('#lines', root).insertAdjacentHTML('beforeend', line(count++));
  };
  $('#pif', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const rows = [];
    root.querySelectorAll('[data-line]').forEach((box) => {
      const get = (f) => {
        const el = box.querySelector(`[data-lf="${f}"]`);
        return el ? el.value : '';
      };
      if (!(Number(get('bars')) > 0)) return;
      rows.push({
        profileSystem: get('profileSystem'), role: get('role'), color: get('color'),
        bars: get('bars'), totalKg: get('totalKg'), pricePerKg: get('pricePerKg'), pricePerBar: get('pricePerBar'),
        barLengthMm: (S.bar || {}).lengthMm || 6000
      });
    });
    if (!rows.length) { toast('مفيش سطور بأعواد'); return; }
    const inv = purchaseInvoiceRecord({
      supplierId: fd.get('supplierId') || null,
      number: nextPurchaseNumber(state.purchases || []),
      supplierInvoiceNo: fd.get('supplierInvoiceNo'),
      date: fd.get('date'), terms: fd.get('terms'), note: fd.get('note'), lines: rows
    });
    inv.workshopId = wid();
    inv.currency = inv.currency || moneyCurrency().code;
    await db.put('purchases', inv);
    state.purchases = [...(state.purchases || []), inv];
    // كل سطر بيدخل المخزون
    const dlvs = deliveriesOfPurchase(inv, { makeDelivery: deliveryRecord });
    for (const d of dlvs) {
      d.workshopId = wid();
      await db.put('deliveries', d);
      state.deliveries = [...(state.deliveries || []), d];
    }
    // وعلى المورد: آجل = علينا، نقدي = علينا ودفعناه
    if (inv.supplierId && inv.amount > 0) {
      const base = { supplierId: inv.supplierId, date: inv.date, amount: inv.amount, note: `فاتورة شراء ${inv.number}`, workshopId: wid() };
      const purchase = { ...base, id: `mv-${Date.now().toString(36)}p`, kind: 'purchase' };
      await db.put('supplierMoves', purchase);
      state.supplierMoves = [...(state.supplierMoves || []), purchase];
      if (inv.terms === 'cash') {
        const paid = { ...base, id: `mv-${Date.now().toString(36)}q`, kind: 'payment' };
        await db.put('supplierMoves', paid);
        state.supplierMoves = [...state.supplierMoves, paid];
      }
    }
    toast('اتحفظت الفاتورة ودخلت المخزون');
    permitLeaving(); // اتحفظ: مفيش كلام ضايع، ما نسألش المستخدم تاني
    location.hash = `#/purchase/${inv.id}`;
  });
}

function viewPurchase(id) {
  const inv = (state.purchases || []).find((p) => p.id === id);
  if (!inv) { location.hash = '#/purchases'; return; }
  const sup = (state.suppliers || []).find((s) => s.id === inv.supplierId) || {};
  const S = state.settings;
  setHeader(t('pur.doc', { n: inv.number || '' }), '#/purchases');
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>${t('pur.supplier')}</span><b>${esc(sup.name || t('pur.noSupplier'))}</b></div>
      <div class="sum"><span>${t('common.date')}</span><span>${esc(arDate(inv.date))}</span></div>
      <div class="sum"><span>${t('pur.supplierInvoice')}</span><span>${esc(inv.supplierInvoiceNo || '—')}</span></div>
      <div class="sum"><span>${t('pur.payment')}</span><span>${inv.terms === 'cash' ? t('pur.cash') : t('pur.credit')}</span></div>
      ${inv.lines.map((l) => `<div class="sum"><span>${esc((S.profileSystems[l.profileSystem] || {}).name || l.profileSystem)} · ${esc(roleAr(l.role))}${l.color ? ' · ' + esc(l.color) : ''}</span><span>${t('pur.barsCount', { n: l.bars })}${l.totalKg ? t('pur.kg', { n: l.totalKg }) : ''}${l.amount != null ? ' · ' + egp(l.amount) : t('pur.noPrice')}</span></div>`).join('')}
      ${inv.lines.some((l) => l.fx) ? `<div class="sum"><span>${t('cur.doc')}</span><span>${inv.lines.filter((l) => l.fx).map((l) => `${esc(l.fx.code)} × ${egp(l.fx.rate)}`).join(' · ')}</span></div>` : ''}
      <div class="sum"><span>${t('common.total')}</span><b>${inv.amount == null ? t('pur.priceNotRecorded') : egp(inv.amount)}</b></div>
      ${inv.note ? `<p class="muted">${esc(inv.note)}</p>` : ''}
      <button class="btn block" id="pPrint" style="margin-top:8px">${t('pur.print')}</button>
    </div>
    <div style="height:12px"></div>`;
  $('#pPrint', view()).onclick = () => window.print();
}
// ===== الخزنة والبنك: أرصدة من المستندات، تحويل، وتسوية =====
function treasuryDocs() {
  return {
    payments: state.payments || [],
    supplierMoves: state.supplierMoves || [],
    expenses: state.expenses || [],
    returns: state.returns || [],
    transfers: state.transfers || [],
    reconciliations: state.reconciliations || []
  };
}

function viewTreasury() {
  setHeader(t('tr.title'), '#/shop');
  const S = state.settings;
  const ledger = treasuryLedger(S, treasuryDocs());
  const accounts = accountsOf(S);
  // «إلى» مابيبدأش على نفس حساب «من»
  const secondAccountId = accounts.length > 1 ? accounts[1].id : '';
  view().innerHTML = `
    <div class="card">
      <h2>${t('tr.balances')}</h2>
      ${(() => {
        // مفيش أي حركة على الحسابات؟ «مفيش حركة لسه» بدل أرصدة كلها ٠ ج
        const moved = ledger.accounts.some((a) => Number(a.opening) || Number(a.in) || Number(a.out) || Number(a.balance));
        if (!moved) return `<p class="note">${t('tr.noMovement')}</p>`;
        return ledger.accounts.map((a) => `<div class="sum"><span>${esc(a.name)} · ${esc(kindOfAccount(a.kind))}</span>
        <b style="${a.balance < 0 ? 'color:#a33' : ''}">${moneySigned(a.balance)}</b></div>
        ${a.balance < 0 ? `<div class="muted" style="font-size:11px;color:#a33;margin:0 2px 6px">${t('tr.negative')}</div>` : ''}
        <div class="muted" style="font-size:12px;margin:0 2px 6px">${t('tr.acctLine', { o: egp(a.opening), i: egp(a.in), x: egp(a.out) })}</div>
        ${(() => {
          const mv = treasuryMoves(S, treasuryDocs(), a.id);
          if (mv.rows.length < 2) return '';
          return `<details class="tmoves" style="margin:0 2px 8px">
            <summary class="muted" style="font-size:12px;cursor:pointer">سجل الحركة (${mv.rows.length - 1}) — آخر رصيد ${esc(egp(mv.closing))}</summary>
            ${mv.closing !== a.balance ? `<p style="color:#b00020;font-weight:700;font-size:12px;margin:4px 0">⚠ السجل بيقول ${esc(egp(mv.closing))} والحساب بيقول ${esc(egp(a.balance))}</p>` : ''}
            <div class="sum" style="font-size:12px"><span>التاريخ · النوع · المرجع</span><span>داخل · خارج · الرصيد بعد</span></div>
            ${mv.rows.map((x) => `<div class="sum" style="font-size:12px"><span>${esc(moveDate(x.date))} · ${esc(x.kind)}${x.ref ? ' · ' + esc(x.ref) : ''}</span><span>داخل ${x.in ? esc(moneySigned(x.in)) : '—'} · خارج ${x.out ? esc(moneySigned(x.out)) : '—'} · <b>الرصيد ${esc(moneySigned(x.balance))}</b></span></div>`).join('')}
          </details>`;
        })()}`).join('')
          + `<div class="sum"><span>${t('common.total')}</span><b>${egp(ledger.total)}</b></div>
      <div class="muted" style="font-size:12px">${t('tr.cashBank', { c: egp(ledger.cash), b: egp(ledger.bank) })}</div>`;
      })()}
    </div>

    <div class="card">
      <h2>${t('tr.transfer')}</h2>
      <form id="trf">
        <div class="row">
          <div style="flex:1"><label>${t('tr.from')}</label><select name="fromId" id="trFrom">
            ${accounts.map((a) => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('')}
          </select></div>
          <div style="flex:1"><label>${t('tr.to')}</label><select name="toId" id="trTo">
            <option value="">${t('tr.pickTo')}</option>
            ${accounts.map((a) => `<option value="${esc(a.id)}" ${a.id === secondAccountId ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
          </select></div>
        </div>
        <div class="muted" id="trWarn" style="font-size:12px;color:var(--danger,#c00);margin-top:4px"></div>
        <div class="row">
          <div style="flex:1"><label>${t('tr.amount')}</label><input name="amount" type="text" inputmode="decimal" required>
            <div class="muted" id="trAvail" style="font-size:11px"></div></div>
          <div style="flex:1"><label>${t('common.date')}</label>
            ${dmyField('trdate', todayISO(), { target: '#trDateHidden' })}
            <input type="hidden" name="date" id="trDateHidden" value="${todayISO()}">
          </div>
        </div>
        <div class="field"><label>${t('common.note')}</label><input name="note" placeholder="${t('tr.noteHint')}"></div>
        <button class="btn primary block" type="submit">${t('tr.saveTransfer')}</button>
      </form>
    </div>

    <div class="card">
      <h2>${t('tr.reconcile')}</h2>
      <p class="muted">${t('tr.reconcileNote')}</p>
      <form id="recf">
        <div class="row">
          <div style="flex:1"><label>${t('tr.account')}</label><select name="accountId">
            ${ledger.accounts.map((a) => `<option value="${esc(a.id)}">${esc(a.name)} · ${egp(a.balance)}</option>`).join('')}
          </select></div>
          <div style="flex:1"><label>${t('tr.counted')}</label><input name="counted" type="text" inputmode="decimal" required></div>
          <div style="flex:1"><label>${t('common.date')}</label>
            ${dmyField('recdate', todayISO(), { target: '#recDateHidden' })}
            <input type="hidden" name="date" id="recDateHidden" value="${todayISO()}">
          </div>
        </div>
        <div class="field"><label>${t('common.note')}</label><input name="note"></div>
        <button class="btn block" type="submit">${t('tr.saveReconcile')}</button>
      </form>
      ${(state.reconciliations || []).slice(-5).reverse().map((r) => `<div class="sum"><span>${esc(moveDate(r.date))} · ${esc(r.note || t('tr.reconcileWord'))}</span><span>${r.difference === 0 ? t('tr.match') : (r.difference < 0 ? '− ' + egp(Math.abs(r.difference)) : egp(r.difference))}</span></div>`).join('')}
    </div>

    <div class="card">
      <h2>${t('tr.newAccount')}</h2>
      <form id="accf">
        <div class="row">
          <div style="flex:1"><label>${t('tr.name')}</label><input name="name" placeholder="${t('tr.nameHint')}" required></div>
          <div style="width:110px"><label>${t('tr.kind')}</label><select name="kind">
            ${ACCOUNT_KINDS.map((k) => `<option value="${k.key}">${esc(k.name)}</option>`).join('')}
          </select></div>
          <div style="width:120px"><label>${t('tr.opening')}</label><input name="opening" type="text" inputmode="decimal" value=""></div>
        </div>
        <button class="btn block" type="submit">${t('tr.addAccount')}</button>
      </form>
    </div>
    <div style="height:12px"></div>`;

  const root = view();
  const trf = $('#trf', root);
  const fromSel = $('#trFrom', root);
  const toSel = $('#trTo', root);
  const trWarn = $('#trWarn', root);
  const trBtn = trf ? trf.querySelector('button[type="submit"]') : null;
  const checkTransferUi = () => {
    if (!fromSel || !toSel) return true;
    const same = !toSel.value || fromSel.value === toSel.value;
    if (trWarn) trWarn.textContent = !toSel.value ? t('tr.pickToWarn') : (same ? t('tr.sameAccount') : '');
    if (trBtn) trBtn.disabled = same;
    return !same;
  };
  const paintAvail = () => {
    const box = $('#trAvail', root);
    if (!box || !fromSel) return;
    const a = ledger.accounts.find((x) => x.id === fromSel.value);
    box.textContent = a ? `المتاح في ${a.name}: ${moneySigned(a.balance)}` : '';
  };
  if (fromSel) fromSel.addEventListener('change', () => { paintAvail(); checkTransferUi(); });
  if (toSel) toSel.addEventListener('change', checkTransferUi);
  paintAvail();
  checkTransferUi();
  trf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const amount = num(fd.get('amount')) || 0;
    if (!fd.get('toId') || fd.get('fromId') === fd.get('toId')) { toast(t('tr.sameAccount')); return; }
    const check = canTransfer(ledger, fd.get('fromId'), fd.get('toId'), amount);
    if (!check.ok) { toast(check.reason); return; }
    const rec = transferRecord({ fromId: fd.get('fromId'), toId: fd.get('toId'), amount, date: fd.get('date'), note: fd.get('note') });
    rec.workshopId = wid();
    await db.put('transfers', rec);
    state.transfers = [...(state.transfers || []), rec];
    toast(t('tr.saved'));
    viewTreasury();
  });
  $('#recf', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const accId = fd.get('accountId');
    const acc = ledger.accounts.find((a) => a.id === accId);
    const rec = reconcileRecord({
      accountId: accId, date: fd.get('date'), counted: fd.get('counted'),
      computed: acc ? acc.balance : 0, note: fd.get('note')
    });
    rec.workshopId = wid();
    await db.put('reconciliations', rec);
    state.reconciliations = [...(state.reconciliations || []), rec];
    toast(rec.difference === 0 ? t('tr.matchToast') : t('tr.diffToast', { d: egp(rec.difference) }));
    viewTreasury();
  });
  $('#accf', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const acc = accountRecord({ name: fd.get('name'), kind: fd.get('kind'), opening: fd.get('opening') });
    if (!acc.name) { toast(t('tr.nameRequired')); return; }
    S.treasury = { ...(S.treasury || {}), accounts: [...accounts, acc] };
    await saveWorkshop();
    await db.saveSettings(S);
    toast(t('tr.accountAdded'));
    viewTreasury();
  });
}
// ===== كشف حساب العميل: مطبوع/PDF وواتساب =====
function viewCustomerStatement(id) {
  const c = customerOf(id);
  if (!c) { location.hash = '#/customers'; return; }
  const invoices = (state.invoices || []).filter((i) => i.customerId === id);
  const payments = (state.payments || []).filter((p) => p.customerId === id);
  const returns = (state.returns || []).filter((r) => r.customerId === id);
  const orders = (state.orders || []).filter((o) => o.customerId === id);
  // الفواتير بتعرض المدفوع من مستندات الدفعات، مش من رقم مخزّن على الفاتورة
  const st = customerStatement({ customer: c, invoices: invoices.map((i) => invPaid(i)), payments, returns, orders });
  setHeader(`كشف حساب — ${c.name}`, `#/customer/${id}`);
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>${esc(c.name)}</span><b>${c.phone ? esc(c.phone) : ''}</b></div>
      <div class="sum"><span>عدد الأوامر</span><span>${st.totals.orders}${st.totals.uninvoiced ? ` (${st.totals.uninvoiced} من غير فاتورة)` : ''}</span></div>
      <div class="sum"><span>إجمالي الفواتير</span><span>${egp(st.totals.invoices)}</span></div>
      <div class="sum"><span>مدفوع</span><span>${egp(st.totals.paid + st.totals.collections)}</span></div>
      <div class="sum"><span>مرتجعات</span><span>${egpMinus(st.totals.returns)}</span></div>
      <div class="sum"><span>${t('st.net')}</span><b>${egp(st.totals.net)}</b></div>
      ${st.totals.refundsCash ? `<div class="sum"><span>${t('st.refundsCash')}</span><span>${egp(st.totals.refundsCash)}</span></div>` : ''}
      <div class="sum"><span>المستحق</span><b>${egp(st.closing)}</b></div>
      <div class="row" style="margin-top:10px">
        <button class="btn" id="csPrint">طباعة / PDF</button>
        <button class="btn primary" id="csWa">واتساب</button>
      </div>
    </div>
    <div class="card">
      <h2>الحركة</h2>
      ${st.rows.length ? st.rows.map((r) => `<div class="sum" style="align-items:flex-start">
        <span>${esc(r.date || '—')} · ${esc(r.label)}</span>
        <span>${r.debit ? egp(r.debit) : egpMinus(r.credit)} · <b>${egp(r.balance)}</b></span>
      </div>`).join('') : '<p class="muted">مفيش حركة على العميل ده.</p>'}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  $('#csPrint', root).onclick = () => window.print();
  $('#csWa', root).onclick = () => {
    const txt = statementText(c, st, (state.settings.workshop || {}).name || '');
    shareText(`كشف حساب — ${c.name}`, txt);
  };
}
// ===== التقارير: فترة مخصصة · ضريبة · مخزون دوري =====
function viewReports() {
  setHeader('التقارير', '#/shop');
  if (!hasPro(state.settings, 'profits')) { view().innerHTML = proGate('profits', { hint: t('pro.hint.profits') }); return; }
  const S = state.settings;
  const month = todayISO().slice(0, 7);
  const from = state.reportFrom || `${month}-01`;
  const to = state.reportTo || todayISO();
  const docs = reportDocs();
  const r = rangeReport({ from, to }, docs);
  const tot = taxReport({ from, to }, docs, S);
  const st = stockPeriodReport({ from, to }, {
    deliveries: state.deliveries || [], issues: state.issues || [],
    returns: state.returns || [], adjustments: state.adjustments || []
  });
  view().innerHTML = `
    <div class="card">
      <h2>الفترة</h2>
      <div class="row">
        <div style="flex:1"><label>من</label>${dmyField('repFrom', esc(from), { target: '#repFrom' })}<input id="repFrom" type="hidden" value="${esc(from)}"></div>
        <div style="flex:1"><label>إلى</label>${dmyField('repTo', esc(to), { target: '#repTo' })}<input id="repTo" type="hidden" value="${esc(to)}"></div>
      </div>
      <div class="row no-print" style="margin-top:8px">
        <button class="btn" data-q="month">الشهر الحالي</button>
        <button class="btn" data-q="last">الشهر اللي فات</button>
        <button class="btn" data-q="year">السنة</button>
        <button class="btn" id="repPrint">طباعة / PDF</button>
      </div>
    </div>

    <div class="card">
      <h2>مبيعات وأرباح</h2>
      ${(() => {
        // مفيش فواتير خالص: الأرقام اللي جوه حساب (صافي، تكلفة، ربح) بتبقى «—» مش «٠ ج»،
        // عشان محدش يفتكر إن الربح صفر وهو لسه مش محسوب.
        const hasInv = state.invoices.length > 0;
        const dash = t('rep.dash');
        const money = (v) => (hasInv ? egp(v) : dash);
        const num = (v) => arDigits(v);
        return (hasInv ? '' : `<p class="note">${t('rep.noSales')}</p>`)
          + `<div class="sum"><span>المبيعات</span><b>${money(r.sales)}</b></div>`
          + `<div class="sum"><span>مرتجعات</span><span>${money(-r.saleReturns)}</span></div>`
          + `<div class="sum"><span>صافي المبيعات</span><b>${money(r.netSales)}</b></div>`
          + `<div class="sum"><span>التكلفة</span><span>${money(r.cost)}</span></div>`
          + `<div class="sum"><span>الربح الإجمالي</span><b>${money(r.gross)}${hasInv && r.marginPct != null ? ' · ' + pctLabel(r.marginPct) : ''}</b></div>`
          + `<div class="sum"><span>مصاريف الورشة</span><span>${money(-r.expenses)}</span></div>`
          + `<div class="sum"><span>الربح الصافي</span><b>${money(r.net)}</b></div>`
          + `<div class="muted" style="font-size:12px;display:flex;flex-wrap:wrap;gap:4px 10px;white-space:normal;line-height:1.7">`
            + `<span><bdi>${num(r.counts.invoices)}</bdi> ${t('rep.invWord')}</span>`
            + `<span><bdi>${num(r.counts.orders)}</bdi> ${t('rep.ordWord')}</span>`
            + `<span><bdi>${num(r.counts.expenses)}</bdi> ${t('rep.expWord')}</span>`
            + (r.missingCost ? `<span style="color:#8a4b00"><bdi>${num(r.missingCost)}</bdi> ${t('rep.noCostWord')}</span>` : '')
            + `</div>`;
      })()}
    </div>

    <div class="card">
      <h2>تحصيل ومشتريات</h2>
      ${(() => {
        // نفس القاعدة: مفيش مستندات؟ «—» مش «٠ ج»
        const any = Number(r.collections) || Number(r.purchasesTotal) || Number(r.supplierPaid);
        const money = (v) => (any ? egp(v) : t('rep.dash'));
        return `<div class="sum"><span>تحصيل من العملاء</span><b>${money(r.collections)}</b></div>
      <div class="sum"><span>فواتير شراء</span><span>${money(r.purchasesTotal)}</span></div>
      <div class="sum"><span>مدفوع للموردين</span><span>${money(r.supplierPaid)}</span></div>`;
      })()}
    </div>

    <div class="card">
      <h2>${t('tax.rep.title')}</h2>
      ${(() => {
        // مفيش فواتير خالص؟ كارت الضريبة كله «—» مش خمس سطور ٠ ج
        const hasInv = state.invoices.length > 0;
        const money = (v) => (hasInv ? egp(v) : t('rep.dash'));
        return `<div class="sum"><span>${t('tax.rep.taxableSales')}</span><span>${money(tot.salesTotal)}</span></div>`
          + `<div class="sum"><span>${t('tax.rep.grossOutput')}</span><span>${money(tot.outputGross)}</span></div>`
          + (tot.returnsTax ? `<div class="sum"><span>${t('tax.rep.returnsTax')}</span><span>${egpMinus(tot.returnsTax)}</span></div>` : '')
          + `<div class="sum"><span>${t('tax.rep.output')}</span><b>${money(tot.output)}</b></div>`
          + `<div class="sum"><span>${t('tax.rep.input')}</span><span>${money(tot.input)}</span></div>`
          + `<div class="sum"><span>${t('tax.rep.payable')}</span><b>${money(tot.payable)}</b></div>`;
      })()}
      <div class="muted" style="font-size:12px">${t('tax.rep.counts', { n: arDigits(tot.invoicesWithTax), m: arDigits(tot.invoicesWithoutTax) })} · ${t('tax.rep.notRevenue')}</div>
      <div class="muted" style="font-size:12px">${t('tax.rep.inputNote')}${tot.unknownPurchases ? ' ' + t('tax.rep.unknownPurchases', { n: arDigits(tot.unknownPurchases) }) : ''}</div>
    </div>

    <div class="card">
      <h2>المخزون الدوري</h2>
      ${st.rows.length ? st.rows.map((x) => `<div class="sum"><span>${esc((S.profileSystems[x.profileSystem] || {}).name || x.profileSystem)} · ${esc(x.role)}${x.color ? ' · ' + esc(x.color) : ''}</span><span><bdi>${x.opening}</bdi> + <bdi>${x.in}</bdi> − <bdi>${x.out}</bdi> = <b><bdi>${x.closing}</bdi></b></span></div>`).join('') : '<p class="muted">مفيش حركة مخزون في الفترة.</p>'}
      ${(() => {
        // كله صفر؟ «مفيش حركة» كفاية — الصفر العربي بيبان نقطة وسط فواصل وبيتلخبط
        const any = Number(st.totals.opening) || Number(st.totals.in) || Number(st.totals.out) || Number(st.totals.closing);
        if (!any) return '';
        return `<div class="sum"><span>الإجمالي</span><b><bdi>${arDigits(st.totals.closing)}</bdi></b></div>
      <div class="muted" style="font-size:12px">${t('rep.stockBreak', { o: arDigits(st.totals.opening), i: arDigits(st.totals.in), x: arDigits(st.totals.out) })}</div>`;
      })()}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  const go = () => {
    state.reportFrom = $('#repFrom', root).value;
    state.reportTo = $('#repTo', root).value;
    viewReports();
  };
  $('#repFrom', root).onchange = go;
  $('#repTo', root).onchange = go;
  root.querySelectorAll('[data-q]').forEach((b) => {
    b.onclick = () => {
      const q = b.dataset.q;
      const now = todayISO();
      const y = Number(now.slice(0, 4));
      const m = Number(now.slice(5, 7));
      if (q === 'month') { state.reportFrom = `${now.slice(0, 7)}-01`; state.reportTo = now; }
      if (q === 'last') {
        const lm = m === 1 ? 12 : m - 1;
        const ly = m === 1 ? y - 1 : y;
        const mm = String(lm).padStart(2, '0');
        state.reportFrom = `${ly}-${mm}-01`;
        state.reportTo = `${ly}-${mm}-${new Date(ly, lm, 0).getDate()}`;
      }
      if (q === 'year') { state.reportFrom = `${y}-01-01`; state.reportTo = now; }
      viewReports();
    };
  });
  $('#repPrint', root).onclick = () => window.print();
}
// ===== شاشة القفل =====
function viewLock() {
  setHeader(t('acc.lockTitle'), null);
  const pins = usersOf(state.settings).filter((u) => u.pinHash);
  const op = ownerPin(state.settings);
  const ownerName = ownerLabel();
  view().innerHTML = `
    <div class="card" style="margin-top:24px">
      <h2>${t('acc.lockH2')}</h2>
      <p class="note" style="margin:0 4px 10px">${t('acc.lockBody')}</p>
      <div class="field"><label>${t('acc.user')}</label><select id="lkUser">
        <option value="${OWNER_ID}">${esc(ownerName)} · ${esc(roleName('owner'))}${op ? '' : ` — ${t('acc.ownerNoPin')}`}</option>
        ${pins.map((u) => `<option value="${esc(u.id)}">${esc(u.name)} · ${esc(roleName(u.role))}</option>`).join('')}
      </select></div>
      <div class="field" id="lkPinWrap"><label>${t('acc.pin')}</label><input id="lkPin" type="password" inputmode="numeric" autocomplete="off" placeholder="••••"></div>
      <div class="muted" id="lkErr" style="margin:0 4px 8px;color:var(--danger,#c00)"></div>
      <button class="btn primary block" id="lkGo">${t('acc.login')}</button>
      <button class="btn block" id="lkForgot" style="margin-top:8px">${t('acc.forgotPin')}</button>
      <p class="note" style="margin:8px 4px 0;font-size:12px">${t('acc.ownerHint')}</p>
    </div>`;
  const root = view();
  const pinWrap = $('#lkPinWrap', root);
  const pinInput = $('#lkPin', root);
  // صاحب الورشة من غير بين: الخانة تتخفي والزرار يدخّل على طول
  const syncPin = () => {
    const id = $('#lkUser', root).value;
    const u = id === OWNER_ID ? { id: OWNER_ID, pinHash: op ? 'owner' : null } : pins.find((x) => x.id === id);
    const need = !!(u && u.pinHash);
    pinWrap.hidden = !need;
    $('#lkGo', root).textContent = need ? t('acc.login') : t('acc.enterNoPin');
    return { id, need };
  };
  $('#lkUser', root).onchange = () => { $('#lkErr', root).textContent = ''; if (pinInput) pinInput.value = ''; syncPin(); };
  syncPin();
  const enter = (user) => {
    session.userId = user.id;
    session.role = user.role;
    session.name = user.name;
    // بعد الدخول مابننسيبوش على مسار مش من صلاحيته (كان بيفتح على «مش ضمن صلاحياتك»)
    const here = location.hash.replace(/^#/, '') || '/orders';
    if (!canAccess(user.role, here)) location.hash = '#/';
    toast(t('acc.welcome', { n: user.name }));
    route();
  };
  const go = async () => {
    const { id, need } = syncPin();
    if (id === OWNER_ID) {
      const user = { id: OWNER_ID, name: ownerName, role: 'owner' };
      if (!need) return enter(user);
      if (!(await verifyPin(op, $('#lkPin', root).value))) {
        $('#lkErr', root).textContent = t('acc.wrongPin');
        $('#lkPin', root).value = '';
        return;
      }
      return enter(user);
    }
    const user = pins.find((u) => u.id === id);
    const ok = await verifyPin(user, $('#lkPin', root).value);
    if (!ok) {
      $('#lkErr', root).textContent = t('acc.wrongPin');
      $('#lkPin', root).value = '';
      return;
    }
    enter(user);
  };
  $('#lkGo', root).onclick = go;
  $('#lkPin', root).onkeydown = (e) => { if (e.key === 'Enter') go(); };
  $('#lkForgot', root).onclick = async () => {
    const ok = await confirmSheet(t('acc.forgotAsk'), { okText: t('acc.forgotOk'), cancelText: t('common.cancel') });
    if (!ok) return;
    clearAllPins(state.settings);
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast(t('acc.forgotDone'));
    session.userId = OWNER_ID;
    session.role = 'owner';
    session.name = ownerName;
    route();
  };
  setTimeout(() => { if (pinInput && !pinWrap.hidden) pinInput.focus(); }, 50);
}

// ===== شاشة ممنوع =====
function viewDenied(path) {
  setHeader(t('acc.deniedTitle'), '#/');
  view().innerHTML = `
    <div class="card" style="margin-top:24px">
      <h2>${t('acc.deniedH2')}</h2>
      <p class="note" style="margin:0 4px 10px">${t('acc.deniedBody', { role: esc(roleName(session.role)), path: esc(path) })}</p>
      <a class="btn primary block" href="#/">${t('acc.backHome')}</a>
      ${lockEnabled(state.settings) ? `<button class="btn block" id="dnLock" style="margin-top:8px">${t('acc.switchUser')}</button>` : ''}
    </div>`;
  const b = $('#dnLock');
  if (b) b.onclick = () => { session.userId = null; session.role = 'owner'; location.hash = '#/'; route(); };
}

// ===== المستخدمين والصلاحيات =====
// بوابة الباقة المدفوعة: البند بيفضل ظاهر ومكتوب إنه مدفوع، ومفيش رسالة خطأ ولا شاشة فاضية.
function proGate(featureKey, { title = '', hint = '' } = {}) {
  const name = PRO_FEATURES[featureKey] || '';
  return `<div class="card" id="proGate">
      <h2>${esc(title || name || t('pro.features'))}</h2>
      <p class="muted">${esc(t('pro.gateBody'))}</p>
      ${hint ? `<p class="muted" style="font-size:12px">${esc(hint)}</p>` : ''}
      <a class="btn primary block" href="#/subscribe" style="text-align:center">${esc(t('pro.gateCta'))}</a>
    </div>`;
}

// ===== إدخال الوحدة: شاشة واحدة، نتيجة بتتحدّث وانت بتكتب =====
// القاعدة: مفيش «التالي» ولا معالج خطوات. تدوس على النوع، تكتب المقاس، تدوس «أضف».
// كل حاجة بتتحسب في نفس اللحظة (input مش change)، والإعدادات في تاب تاني خالص.
const UNIT_TYPES = [
  { key: 'base', name: 'سفلي' },
  { key: 'wall', name: 'علوي' },
  { key: 'tall', name: 'دولاب' },
  { key: 'corner', name: 'ركنة' },
  { key: 'fixed', name: 'تابث' },
  { key: 'reinforced', name: 'مدعم' }
];

function unitDraftOf() {
  if (!state.unitDraft) state.unitDraft = { type: 'base', w: 60, h: 85, d: 60, shelves: 1, fixed: { on: false, side: 'top', sizeCm: 5 } };
  if (!Array.isArray(state.unitList)) state.unitList = [];
  return state.unitDraft;
}

function unitAreaCm2(u) {
  const w = Number(u.w) || 0; const h = Number(u.h) || 0;
  const f = u.fixed && u.fixed.on ? Math.max(0, Number(u.fixed.sizeCm) || 0) : 0;
  // الإضافة الثابتة بتاكل من الضلع اللي فيه: أعلى/أسفل بيقصّوا من الارتفاع، يمين/يسار من العرض
  const vertical = !u.fixed || u.fixed.side === 'top' || u.fixed.side === 'bottom';
  const ww = vertical ? w : Math.max(0, w - f);
  const hh = vertical ? Math.max(0, h - f) : h;
  return Math.round(ww * hh * 10) / 10;
}

/** قطع الإضافة الثابتة: بتضيف قطعة بمقاسها على الضلع المختار. */
function unitFixedPiece(u) {
  if (!u.fixed || !u.fixed.on) return null;
  const f = Math.max(0, Number(u.fixed.sizeCm) || 0);
  if (!(f > 0)) return null;
  const w = Number(u.w) || 0; const h = Number(u.h) || 0;
  const vertical = u.fixed.side === 'top' || u.fixed.side === 'bottom';
  const label = { top: 'ثابت أعلى', bottom: 'ثابت أسفل', right: 'ثابت يمين', left: 'ثابت يسار' }[u.fixed.side] || 'ثابت';
  return { label, wCm: vertical ? w : f, hCm: vertical ? f : h, count: 1 };
}

function viewUnitEntry() {
  setHeader(t('uent.title'), '#/shop');
  const u = unitDraftOf();
  const door = doorSize(u.w, u.h, state.settings);
  const areaCm2 = unitAreaCm2(u);
  const totalCm2 = state.unitList.reduce((a, x) => a + unitAreaCm2(x), 0);
  view().innerHTML = `
    <div class="card">
      <div class="row" style="gap:6px;flex-wrap:wrap">
        ${UNIT_TYPES.map((ty) => `<button class="btn${u.type === ty.key ? ' primary' : ''}" type="button" data-utype="${esc(ty.key)}" style="flex:1;min-width:88px">${esc(ty.name)}</button>`).join('')}
      </div>
    </div>
    <div class="card">
      <div style="background:#f6f4ee;border:1px solid var(--line);border-radius:10px;padding:14px;text-align:center">
        <div style="font-size:22px;font-weight:700">${arDigits(u.w)} × ${arDigits(u.h)} × ${arDigits(u.d)}</div>
        ${u.fixed.on ? `<div style="margin:8px auto 0;width:120px;height:80px;border:2px solid #6b6455;position:relative;border-radius:4px">
          ${(() => {
            const th = '10px'; const side = u.fixed.side;
            const pos = side === 'top' ? `left:0;right:0;top:0;height:${th}` : side === 'bottom' ? `left:0;right:0;bottom:0;height:${th}` : side === 'right' ? `top:0;bottom:0;right:0;width:${th}` : `top:0;bottom:0;left:0;width:${th}`;
            return `<div style="position:absolute;${pos};background:#c9b98f"></div>`;
          })()}
        </div>` : ''}
        <div class="muted" style="font-size:12px">${esc(t('uent.cm'))} · ${esc((UNIT_TYPES.find((x) => x.key === u.type) || UNIT_TYPES[0]).name)}</div>
      </div>
      <div class="row" style="gap:6px;margin-top:10px">
        <div style="flex:1"><label>${esc(t('uent.w'))}</label><input data-uf="w" type="text" inputmode="numeric" value="${esc(u.w)}"></div>
        <div style="flex:1"><label>${esc(t('uent.h'))}</label><input data-uf="h" type="text" inputmode="numeric" value="${esc(u.h)}"></div>
        <div style="flex:1"><label>${esc(t('uent.d'))}</label><input data-uf="d" type="text" inputmode="numeric" value="${esc(u.d)}"></div>
      </div>
      <div style="margin-top:10px;border-top:1px solid var(--line);padding-top:10px">
        <label class="row" style="align-items:center;gap:8px"><input id="uFixedOn" type="checkbox" ${u.fixed.on ? 'checked' : ''} style="width:auto"> <span><b>${esc(t('uent.fixed'))}</b></span></label>
        ${u.fixed.on ? `<div class="row" style="gap:6px;margin-top:8px">
          ${[['top', t('uent.sideTop')], ['bottom', t('uent.sideBottom')], ['right', t('uent.sideRight')], ['left', t('uent.sideLeft')]].map(([k, nm]) => `<button class="btn${u.fixed.side === k ? ' primary' : ''}" type="button" data-ufix="${k}" style="flex:1">${esc(nm)}</button>`).join('')}
        </div>
        <div class="row" style="gap:6px;margin-top:8px">
          <div style="flex:1"><label>${esc(t('uent.fixedSize'))}</label><input id="uFixedSize" type="text" inputmode="decimal" value="${esc(u.fixed.sizeCm)}"></div>
        </div>` : ''}
      </div>
      <div class="row" style="gap:8px;align-items:center;margin-top:10px;justify-content:space-between">
        <span>${esc(t('uent.shelves'))}</span>
        <div class="row" style="gap:6px;align-items:center">
          <button class="btn" type="button" id="uMinus" style="width:46px">−</button>
          <b style="min-width:24px;text-align:center">${arDigits(u.shelves)}</b>
          <button class="btn" type="button" id="uPlus" style="width:46px">+</button>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="sum"><span>${esc(t('uent.area'))}</span><b>${arDigits(Math.round(areaCm2 / 100) / 100)} ${esc(t('uent.m2'))}</b></div>
      <div class="sum"><span>${esc(t('uent.door'))}</span><b>${arDigits(door.wCm)} × ${arDigits(door.hCm)} ${esc(t('uent.cm'))}</b></div>
      <div class="sum"><span>${esc(t('uent.shelves'))}</span><b>${arDigits(u.shelves)}</b></div>
    </div>
    <button class="btn primary block" type="button" id="uAdd">${esc(t('uent.add'))}</button>
    ${state.unitList.length ? `<div class="card" style="margin-top:12px">
      <h2>${esc(t('uent.added'))}</h2>
      ${state.unitList.map((x, i) => `<div class="item"><div class="grow"><div class="name">${esc((UNIT_TYPES.find((ty) => ty.key === x.type) || UNIT_TYPES[0]).name)} ${arDigits(x.w)}×${arDigits(x.h)}×${arDigits(x.d)}</div>
        <div class="sub">${esc(t('uent.shelves'))}: ${arDigits(x.shelves)}${x.fixed && x.fixed.on ? ' · ' + esc(unitFixedPiece(x) ? unitFixedPiece(x).label + ' ' + arDigits(x.fixed.sizeCm) : '') : ''}</div></div>
        <button class="x" type="button" data-udel="${i}" aria-label="${esc(t('common.delete'))}">✕</button></div>`).join('')}
      <div class="sum"><span>${esc(t('uent.total'))}</span><b>${arDigits(Math.round(totalCm2 / 100) / 10)} ${esc(t('uent.m2'))}</b></div>
    </div>` : ''}
    <div style="height:12px"></div>`;
  const root = view();
  const live = () => {
    root.querySelectorAll('[data-uf]').forEach((el) => { u[el.dataset.uf] = el.value === '' ? '' : Number(el.value); });
    // بنعيد رسم الأرقام بس، من غير ما نلمس الخانة اللي بيكتب فيها
    const card = root.querySelectorAll('.card')[2];
    const d = doorSize(u.w, u.h, state.settings);
    const a = unitAreaCm2(u);
    if (card) {
      card.innerHTML = `<div class="sum"><span>${esc(t('uent.area'))}</span><b>${arDigits(Math.round(a / 100) / 10)} ${esc(t('uent.m2'))}</b></div>
        <div class="sum"><span>${esc(t('uent.door'))}</span><b>${arDigits(d.wCm)} × ${arDigits(d.hCm)} ${esc(t('uent.cm'))}</b></div>
        <div class="sum"><span>${esc(t('uent.shelves'))}</span><b>${arDigits(u.shelves)}</b></div>`;
    }
    const head = root.querySelector('.card div[style*="font-size:22px"]');
    if (head) head.textContent = `${u.w} × ${u.h} × ${u.d}`;
  };
  root.querySelectorAll('[data-uf]').forEach((el) => { numberField(el, () => live()); });
  root.querySelectorAll('[data-utype]').forEach((b) => {
    b.onclick = () => { u.type = b.dataset.utype; viewUnitEntry(); };
  });
  const fx = $('#uFixedOn', root);
  if (fx) fx.onchange = () => { u.fixed.on = fx.checked; viewUnitEntry(); };
  root.querySelectorAll('[data-ufix]').forEach((b) => { b.onclick = () => { u.fixed.side = b.dataset.ufix; viewUnitEntry(); }; });
  const fsz = $('#uFixedSize', root);
  if (fsz) numberField(fsz, (v) => {
    u.fixed.sizeCm = v;
    const card = root.querySelectorAll('.card')[2];
    const a = unitAreaCm2(u);
    if (card) { const first = card.querySelector('.sum b'); if (first) first.textContent = arDigits(Math.round(a / 100) / 10) + ' ' + t('uent.m2'); }
  });
  const minus = $('#uMinus', root); const plus = $('#uPlus', root);
  if (minus) minus.onclick = () => { u.shelves = Math.max(0, (Number(u.shelves) || 0) - 1); viewUnitEntry(); };
  if (plus) plus.onclick = () => { u.shelves = (Number(u.shelves) || 0) + 1; viewUnitEntry(); };
  const add = $('#uAdd', root);
  if (add) add.onclick = () => {
    state.unitList.push({ ...u });
    toast(t('uent.addedToast'));
    viewUnitEntry();
  };
  root.querySelectorAll('[data-udel]').forEach((b) => {
    b.onclick = () => { state.unitList.splice(Number(b.dataset.udel), 1); viewUnitEntry(); };
  });
}

// ===== موقع العميل: خريطة تتحرّك باللمس، والوسط هو المكان المختار =====
// الخريطة بتحمّل مربّعات OSM وقت ما يكون فيه نت. لو مفيش نت، الشاشة بتفضل شغالة:
// الوصف والإحداثيات بيتحفظوا، والزرار بيفتح تطبيق الخرايط بتاع الموبايل.
function viewCustomerLocation(id) {
  const c = (state.customers || []).find((x) => x.id === id);
  if (!c) { toast(t('cust.notFound')); location.hash = '#/customers'; return; }
  setHeader(t('loc.title'), '#/customer/' + id);
  if (!state.locDraft || state.locDraft.id !== id) {
    const loc = locationOf(c);
    state.locDraft = { id, lat: loc.lat != null ? loc.lat : 30.0444, lon: loc.lon != null ? loc.lon : 31.2357, note: loc.note, zoom: 16, has: loc.has };
  }
  const d = state.locDraft;
  const center = { x: lonToTileX(d.lon, d.zoom), y: latToTileY(d.lat, d.zoom) };
  const cx = Math.floor(center.x); const cy = Math.floor(center.y);
  const ox = (center.x - cx) * 256; const oy = (center.y - cy) * 256;
  const tiles = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    tiles.push(`<img src="${tileUrl(cx + dx, cy + dy, d.zoom)}" width="256" height="256" alt=""
      style="position:absolute;left:${dx * 256 - ox + 130}px;top:${dy * 256 - oy + 130}px;user-select:none;pointer-events:none">`);
  }
  view().innerHTML = `
    <div class="card">
      <div id="mapBox" style="position:relative;height:260px;overflow:hidden;border-radius:12px;background:#e9e6df;touch-action:none">
        ${tiles.join('')}
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-100%);font-size:26px;pointer-events:none">📍</div>
        <div style="position:absolute;left:0;right:0;bottom:0;padding:3px 6px;font-size:10px;color:#555;background:#ffffffcc">© OpenStreetMap</div>
      </div>
      <div class="row" style="gap:6px;margin-top:8px">
        <button class="btn" type="button" id="locMinus">−</button>
        <button class="btn" type="button" id="locPlus">+</button>
        <button class="btn" type="button" id="locHere" style="flex:1">${esc(t('loc.myPlace'))}</button>
      </div>
      <div class="sum"><span>${esc(t('loc.coords'))}</span><b><bdi dir="ltr" data-latin>${d.lat.toFixed(5)} , ${d.lon.toFixed(5)}</bdi></b></div>
      <div class="field"><label>${esc(t('loc.note'))}</label><input id="locNote" value="${esc(d.note)}" placeholder="${esc(t('loc.notePh'))}"></div>
      <p class="muted" style="font-size:12px">${esc(t('loc.hint'))}</p>
      <button class="btn primary block" type="button" id="locSave">${esc(t('loc.save'))}</button>
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  let drag = null;
  const box = $('#mapBox', root);
  const move = (dx, dy) => {
    // السحب بيحرّك الخريطة: البكسل ← إحداثيات جديدة للمركز
    const z = d.zoom;
    const nx = lonToTileX(d.lon, z) - dx / 256;
    const ny = latToTileY(d.lat, z) - dy / 256;
    d.lon = Math.max(-180, Math.min(180, tileToLon(nx, z)));
    d.lat = Math.max(-85, Math.min(85, tileToLat(ny, z)));
    d.has = true;
    viewCustomerLocation(id);
  };
  box.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointerup', () => { drag = null; });
  box.addEventListener('pointercancel', () => { drag = null; });
  box.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x; const dy = e.clientY - drag.y;
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
    drag = { x: e.clientX, y: e.clientY };
    move(dx, dy);
  });
  $('#locPlus', root).onclick = () => { d.zoom = Math.min(19, d.zoom + 1); viewCustomerLocation(id); };
  $('#locMinus', root).onclick = () => { d.zoom = Math.max(10, d.zoom - 1); viewCustomerLocation(id); };
  $('#locHere', root).onclick = () => {
    if (!navigator.geolocation) { toast(t('loc.noGeo')); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => { d.lat = pos.coords.latitude; d.lon = pos.coords.longitude; d.has = true; toast(t('loc.got')); viewCustomerLocation(id); },
      () => toast(t('loc.geoFailed')),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };
  const noteEl = $('#locNote', root);
  if (noteEl) noteEl.onchange = () => { d.note = noteEl.value; };
  $('#locSave', root).onclick = async () => {
    try {
      const idx = (state.customers || []).findIndex((x) => x.id === id);
      if (idx < 0) { toast(t('cust.notFound')); return; }
      const note = ($('#locNote', root) || {}).value || '';
      const updated = { ...state.customers[idx], lat: d.lat, lon: d.lon, placeNote: note };
      state.customers[idx] = updated;
      if (typeof db !== 'undefined' && db.put) await db.put('customers', updated);
      if (typeof saveWorkshop === 'function') await saveWorkshop();
      toast(t('loc.saved'));
      state.locDraft = null;
      location.hash = '#/customer/' + id;
      route();
    } catch (e) {
      toast(String(e && e.message ? e.message : e));
    }
  };
}

// ===== متجر الورشة ====
// منتجات صاحب الورشة بيبيعها بنفسه. مفيش بوابة دفع ولا عمولة — ورقة طلب بتتطبع وتتبعت.
function storeProductsOf() { return Array.isArray(state.settings.storeProducts) ? state.settings.storeProducts : []; }
function storeOrdersOf() { return Array.isArray(state.storeOrders) ? state.storeOrders : []; }

function storeOrderPrint(order) {
  const pays = paymentMethods(state.settings);
  const doc = printDocument({
    kind: 'quote',
    settings: state.settings,
    lang: state.docLang || getLang(),
    title: t('store.orderTitle'),
    meta: [
      { label: t('store.customer'), value: order.customer || t('store.noCustomer') },
      { label: t('store.date'), value: String(order.date || '').slice(0, 10) }
    ],
    head: [t('store.product'), t('store.qty'), t('store.price'), t('store.total')],
    rows: [[order.name, String(order.qty), egp(order.price), egp(order.total)]],
    totals: [{ label: t('store.total'), value: egp(order.total) }],
    note: pays.length ? `${t('store.payments')}: ${pays.join(' · ')}` : t('store.noPayments')
  });
  openPrintDoc(doc);
}

function viewStore() {
  setHeader(t('store.title'), '#/shop');
  const list = storeProductsOf();
  view().innerHTML = `
    <div class="card">
      <div class="row" style="justify-content:space-between;align-items:center">
        <h2 style="margin:0">${esc(t('store.title'))}</h2>
        <a class="btn" href="#/store/admin">${esc(t('store.manage'))}</a>
      </div>
      <p class="muted" style="font-size:12px;margin:8px 0 0">${esc(t('store.hint'))}</p>
    </div>
    ${list.length ? `<div class="card">
      ${list.map((p) => `<div class="item" style="align-items:flex-start">
        <div class="grow">
          <div class="name">${esc(p.name)}</div>
          ${p.desc ? `<div class="sub">${esc(p.desc)}</div>` : ''}
          <div class="sum" style="margin-top:6px"><span>${esc(t('store.price'))}</span><b>${egp(p.price)}</b></div>
          <button class="btn primary" type="button" data-buy="${esc(p.id)}" style="margin-top:6px">${esc(t('store.order'))}</button>
        </div>
      </div>`).join('')}
    </div>` : `<div class="card"><div class="empty">${esc(t('store.none'))}</div></div>`}
    ${storeOrdersOf().length ? `<div class="card">
      <h2>${esc(t('store.myOrders'))}</h2>
      ${storeOrdersOf().slice().reverse().map((o) => `<div class="item">
        <div class="grow"><div class="name">${esc(o.name)} × ${arDigits(o.qty)}</div>
          <div class="sub">${esc(String(o.date || '').slice(0, 10))}${o.customer ? ' · ' + esc(o.customer) : ''}</div></div>
        <b>${egp(o.total)}</b>
        <button class="btn" type="button" data-oreprint="${esc(o.id)}">${esc(t('store.print'))}</button>
      </div>`).join('')}
    </div>` : ''}
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelectorAll('[data-buy]').forEach((b) => {
    b.onclick = async () => {
      const p = storeProductsOf().find((x) => x.id === b.dataset.buy);
      if (!p) return;
      const made = storeOrder(p, { qty: 1, customer: '' });
      if (!made.ok) { toast(made.reason); return; }
      state.storeOrders = [...storeOrdersOf(), made.order];
      await saveWorkshop();
      toast(t('store.ordered'));
      storeOrderPrint(made.order);
      viewStore();
    };
  });
  root.querySelectorAll('[data-oreprint]').forEach((b) => {
    b.onclick = () => {
      const o = storeOrdersOf().find((x) => x.id === b.dataset.oreprint);
      if (o) storeOrderPrint(o);
    };
  });
}

function viewStoreAdmin() {
  setHeader(t('store.manage'), '#/store');
  if (!state.storeDraft) state.storeDraft = { name: '', desc: '', price: '' };
  const d = state.storeDraft;
  const list = storeProductsOf();
  view().innerHTML = `
    <div class="card">
      <h2>${esc(t('store.addProduct'))}</h2>
      <div class="field"><label>${esc(t('store.product'))}</label><input id="stName" value="${esc(d.name)}"></div>
      <div class="field"><label>${esc(t('store.desc'))}</label><input id="stDesc" value="${esc(d.desc)}"></div>
      <div class="field"><label>${esc(t('store.price'))}</label><input id="stPrice" type="text" inputmode="decimal" value="${esc(d.price)}"></div>
      <button class="btn primary block" type="button" id="stAdd">${esc(t('store.addProduct'))}</button>
    </div>
    <div class="card">
      <h2>${esc(t('store.payments'))}</h2>
      <div class="field"><label>${esc(t('store.paymentsHint'))}</label><textarea id="stPay" rows="2" style="width:100%">${esc(((state.settings.store || {}).payments) || '')}</textarea></div>
      <button class="btn block" type="button" id="stPaySave">${esc(t('common.save'))}</button>
    </div>
    <div class="card">
      <h2>${esc(t('store.products'))}</h2>
      ${list.length ? list.map((p) => `<div class="item">
        <div class="grow"><div class="name">${esc(p.name)}</div><div class="sub">${egp(p.price)}${p.desc ? ' · ' + esc(p.desc) : ''}</div></div>
        <button class="x" type="button" data-pdel="${esc(p.id)}" aria-label="${esc(t('common.delete'))}">✕</button>
      </div>`).join('') : `<div class="empty">${esc(t('store.none'))}</div>`}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  const read = () => {
    d.name = ($('#stName', root) || {}).value || '';
    d.desc = ($('#stDesc', root) || {}).value || '';
    d.price = ($('#stPrice', root) || {}).value || '';
  };
  const add = $('#stAdd', root);
  if (add) add.onclick = async () => {
    read();
    const made = storeProduct(d);
    if (!made.ok) { toast(made.reason); return; }
    state.settings.storeProducts = [...storeProductsOf(), made.product];
    await saveWorkshop();
    state.storeDraft = { name: '', desc: '', price: '' };
    toast(t('store.added'));
    route();
  };
  const paySave = $('#stPaySave', root);
  if (paySave) paySave.onclick = async () => {
    const v = ($('#stPay', root) || {}).value || '';
    state.settings.store = { ...(state.settings.store || {}), payments: v };
    await saveWorkshop();
    toast(t('common.save'));
  };
  root.querySelectorAll('[data-pdel]').forEach((b) => {
    b.onclick = async () => {
      state.settings.storeProducts = storeProductsOf().filter((x) => x.id !== b.dataset.pdel);
      await saveWorkshop();
      toast(t('common.delete'));
      route();
    };
  });
}

// ===== ملتقى ملوك الألوميتال ====
// دليل فنيين وتجار وموردين، على الجهاز، بيشتغل أوفلاين. كل واحد بيضيف نفسه بنفسه.
function kingsListOf() {
  return Array.isArray(state.settings.kings) ? state.settings.kings : [];
}

function viewKings() {
  setHeader(t('kg.title'), '#/shop');
  if (!state.kingTab) state.kingTab = 'list';
  if (!state.kingFilter) state.kingFilter = { type: '', specialty: '', region: '' };
  if (!state.kingDraft) state.kingDraft = { name: '', workshop: '', phone: '', type: 'tech', specialty: '', region: '', note: '' };
  const list = kingsListOf();
  const f = state.kingFilter;
  const d = state.kingDraft;
  const opts = kingOptions(list);
  const here = state.lastFix && state.lastFix.lat ? { lat: state.lastFix.lat, lon: state.lastFix.lon } : null;
  const rows = filterKings(list, { ...f, from: here });
  const sel = (v, cur) => (String(cur) === String(v) ? 'selected' : '');
  const listBody = `
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">
      <button class="btn${f.type === '' ? ' primary' : ''}" type="button" data-ktype="" style="flex:1">${esc(t('kg.all'))}</button>
      ${KING_TYPES.map((ty) => `<button class="btn${f.type === ty.key ? ' primary' : ''}" type="button" data-ktype="${esc(ty.key)}" style="flex:1">${esc(ty.name)}</button>`).join('')}
    </div>
    <div class="row" style="gap:6px">
      <div style="flex:1"><label>${esc(t('kg.specialty'))}</label><select id="kSpec"><option value="">${esc(t('kg.all'))}</option>${opts.specialties.map((x) => `<option value="${esc(x)}" ${sel(x, f.specialty)}>${esc(x)}</option>`).join('')}</select></div>
      <div style="flex:1"><label>${esc(t('kg.region'))}</label><select id="kReg"><option value="">${esc(t('kg.all'))}</option>${opts.regions.map((x) => `<option value="${esc(x)}" ${sel(x, f.region)}>${esc(x)}</option>`).join('')}</select></div>
    </div>
    ${rows.length ? rows.map((k) => {
      const typeName = (KING_TYPES.find((ty) => ty.key === k.type) || {}).name || '';
      const wa = waNumber(k.phone);
      return `<div class="item" style="align-items:flex-start">
        <div class="grow">
          <div class="name">${esc(k.name)}${k.workshop ? ` · ${esc(k.workshop)}` : ''} <span class="badge">${esc(typeName)}</span></div>
          <div class="sub">${esc([k.specialty, k.region].filter(Boolean).join(' · '))}${k.distanceKm != null ? ` · ${arDigits(k.distanceKm)} ${esc(t('kg.km'))}` : ''}</div>
          ${k.note ? `<div class="sub">${esc(k.note)}</div>` : ''}
          <div class="row" style="gap:6px;margin-top:6px">
            <a class="btn" href="tel:${esc(k.phone)}">${esc(t('kg.call'))}</a>
            ${wa ? `<a class="btn" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">${esc(t('kg.whatsapp'))}</a>` : ''}
            ${k.lat != null && k.lon != null ? `<a class="btn" href="https://maps.google.com/?q=${esc(String(k.lat))},${esc(String(k.lon))}" target="_blank" rel="noopener">${esc(t('kg.map'))}</a>` : ''}
          </div>
        </div>
        <button class="x" type="button" data-kdel="${esc(k.id)}" aria-label="${esc(t('common.delete'))}">✕</button>
      </div>`;
    }).join('') : `<div class="empty">${esc(t('kg.none'))}</div>`}
    <p class="muted" style="font-size:12px">${esc(t('kg.offlineNote'))}</p>`;

  const joinBody = `
    <div class="field"><label>${esc(t('kg.name'))} *</label><input id="kgName" value="${esc(d.name)}" placeholder="${esc(t('kg.namePh'))}"></div>
    <div class="field"><label>${esc(t('kg.workshop'))}</label><input id="kgShop" value="${esc(d.workshop)}"></div>
    <div class="field"><label>${esc(t('kg.phone'))} *</label><input id="kgPhone" type="text" inputmode="tel" value="${esc(d.phone)}"></div>
    <div class="row" style="gap:6px">
      ${KING_TYPES.map((ty) => `<button class="btn${d.type === ty.key ? ' primary' : ''}" type="button" data-kjtype="${esc(ty.key)}" style="flex:1">${esc(ty.name)}</button>`).join('')}
    </div>
    <div class="row" style="gap:6px;margin-top:8px">
      <div style="flex:1"><label>${esc(t('kg.specialty'))}</label><input id="kgSpec" value="${esc(d.specialty)}" placeholder="${esc(t('kg.specialtyPh'))}"></div>
      <div style="flex:1"><label>${esc(t('kg.region'))}</label><input id="kgRegion" value="${esc(d.region)}" placeholder="${esc(t('kg.regionPh'))}"></div>
    </div>
    <div class="field"><label>${esc(t('kg.note'))}</label><input id="kgNote" value="${esc(d.note)}"></div>
    <div class="card" style="background:#fdf6e3;border-color:#e6d9a8;margin-top:10px">
      <p style="margin:0;font-size:12.5px"><b>${esc(t('kg.consentTitle'))}</b><br>${esc(t('kg.consent'))}</p>
    </div>
    <button class="btn primary block" type="button" id="kgSave" style="margin-top:10px">${esc(t('kg.save'))}</button>`;

  view().innerHTML = `
    <div class="card">
      <div class="row" style="gap:6px">
        <button class="btn${state.kingTab === 'list' ? ' primary' : ''}" type="button" data-ktab="list" style="flex:1">${esc(t('kg.tabList'))}</button>
        <button class="btn${state.kingTab === 'join' ? ' primary' : ''}" type="button" data-ktab="join" style="flex:1">${esc(t('kg.tabJoin'))}</button>
      </div>
      <p class="muted" style="font-size:12px;margin:8px 0 0">${esc(t('kg.subtitle'))}</p>
    </div>
    <div class="card">${state.kingTab === 'list' ? listBody : joinBody}</div>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelectorAll('[data-ktab]').forEach((b) => { b.onclick = () => { state.kingTab = b.dataset.ktab; viewKings(); }; });
  root.querySelectorAll('[data-ktype]').forEach((b) => { b.onclick = () => { f.type = b.dataset.ktype; viewKings(); }; });
  const sp = $('#kSpec', root); if (sp) sp.onchange = () => { f.specialty = sp.value; viewKings(); };
  const rg = $('#kReg', root); if (rg) rg.onchange = () => { f.region = rg.value; viewKings(); };
  root.querySelectorAll('[data-kdel]').forEach((b) => {
    b.onclick = async () => {
      state.settings.kings = kingsListOf().filter((x) => x.id !== b.dataset.kdel);
      await saveWorkshop();
      toast(t('kg.deleted'));
      viewKings();
    };
  });
  root.querySelectorAll('[data-kjtype]').forEach((b) => { b.onclick = () => { d.type = b.dataset.kjtype; viewKings(); }; });
  const read = () => {
    const g = (id) => { const el = $('#' + id, root); return el ? el.value : ''; };
    d.name = g('kgName'); d.workshop = g('kgShop'); d.phone = g('kgPhone');
    d.specialty = g('kgSpec'); d.region = g('kgRegion'); d.note = g('kgNote');
  };
  root.querySelectorAll('input').forEach((el) => { el.onchange = read; });
  const save = $('#kgSave', root);
  if (save) save.onclick = async () => {
    read();
    const made = kingEntry(d);
    if (!made.ok) { toast(made.reason); return; }
    state.settings.kings = [...kingsListOf(), made.entry];
    await saveWorkshop();
    state.kingDraft = { name: '', workshop: '', phone: '', type: 'tech', specialty: '', region: '', note: '' };
    state.kingTab = 'list';
    toast(t('kg.joined'));
    viewKings();
  };
}

// ===== الارتفاع الأنسب ====
// بتدخل ارتفاع السقف، وبيطلعلك ارتفاع الوحدة الأرضية والعلوية والمسافة بينهم.
function viewHeights() {
  setHeader(t('ht.title'), '#/shop');
  if (!state.heightDraft) state.heightDraft = { ceiling: 260 };
  const d = state.heightDraft;
  const r = bestHeights(d.ceiling, state.settings);
  view().innerHTML = `
    <div class="card">
      <p class="muted" style="font-size:12px">${esc(t('ht.hint'))}</p>
      <div class="field"><label>${esc(t('ht.ceiling'))}</label><input id="htCeil" type="text" inputmode="decimal" value="${esc(d.ceiling)}"></div>
      ${r.ok ? `
        <div class="sum"><span>${esc(t('ht.base'))}</span><b>${arDigits(r.baseHCm)} ${esc(t('uent.cm'))}</b></div>
        <div class="sum"><span>${esc(t('ht.marble'))}</span><b>${arDigits(r.marbleHCm)} ${esc(t('uent.cm'))}</b></div>
        <div class="sum"><span>${esc(t('ht.gap'))}</span><b>${arDigits(r.splashCm)} ${esc(t('uent.cm'))}</b></div>
        <div class="sum"><span>${esc(t('ht.wall'))}</span><b>${arDigits(r.wallHCm)} ${esc(t('uent.cm'))}</b></div>
        <div class="sum big"><span>${esc(t('ht.total'))}</span><b>${arDigits(r.totalCm)} ${esc(t('uent.cm'))}</b></div>
        ${r.note ? `<p class="note" style="color:#b03030">${esc(r.note)}</p>` : `<p class="muted" style="font-size:12px">${esc(t('ht.note'))}</p>`}
      ` : `<p class="note" style="color:#b03030">${esc(r.reason)}</p>`}
    </div>
    <div class="card">
      <p class="muted" style="font-size:12px">${esc(t('ht.formula'))}</p>
      <div class="muted" style="font-size:12px"><bdi dir="ltr" data-latin>${arDigits(r.baseHCm)} + ${arDigits(r.marbleHCm)} + ${arDigits(r.splashCm)} + ${arDigits(r.wallHCm)} + ${arDigits(r.topGapCm)} = ${arDigits(r.ceilingCm)} ${esc(t('uent.cm'))}</bdi></div>
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  const el = $('#htCeil', root);
  if (el) numberField(el, (v) => { d.ceiling = v; viewHeights(); });
}

// ===== السلك البليسيه والتند الإيطالي =====
// الرسم بيتحدّث في نفس اللحظة مع أي تغيير: المقاس، اتجاه الفتح، عدد الدرف، واللون.
const SHADE_COLOURS = ['#c0392b', '#e8dcc0', '#2f6f6b', '#4a6fa5'];

function shadingDraftOf() {
  if (!state.shadingDraft) {
    state.shadingDraft = {
      tab: 'pleat', colour: SHADE_COLOURS[0],
      pleat: { w: 50, h: 90, direction: 'h', leaves: 1 },
      awning: { w: 120, h: 90, count: 4 }
    };
  }
  return state.shadingDraft;
}

function pleatSvg(w, h, direction, leaves, colour) {
  const W = 120; const H = 150;
  const gap = leaves > 1 ? 2 : 0;
  const leafW = (W - gap * (leaves - 1)) / leaves;
  let out = '';
  for (let i = 0; i < leaves; i++) {
    const x = i * (leafW + gap);
    out += `<rect x="${x.toFixed(1)}" y="0" width="${leafW.toFixed(1)}" height="${H}" fill="#fff" stroke="#c9c4b6"/>`;
    // خطوط السلك حسب الاتجاه
    const step = 8;
    if (direction === 'h') {
      for (let y = step; y < H; y += step) out += `<line x1="${x.toFixed(1)}" y1="${y}" x2="${(x + leafW).toFixed(1)}" y2="${y}" stroke="${colour}" stroke-width="1.2" opacity="0.55"/>`;
    } else {
      for (let xx = x + step; xx < x + leafW; xx += step) out += `<line x1="${xx.toFixed(1)}" y1="0" x2="${xx.toFixed(1)}" y2="${H}" stroke="${colour}" stroke-width="1.2" opacity="0.55"/>`;
    }
  }
  return `<svg viewBox="0 0 120 150" width="100%" style="background:#f6f4ee;border:1px solid var(--line);border-radius:8px">${out}</svg>`;
}

function awningSvg(w, h, bays, colour) {
  const W = 160; const H = 110;
  let out = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" stroke="#c9c4b6"/>`;
  const bw = W / bays;
  for (let i = 0; i < bays; i++) {
    out += `<rect x="${(i * bw).toFixed(1)}" y="0" width="${(bw * 0.5).toFixed(1)}" height="${H}" fill="${colour}" opacity="0.75"/>`;
  }
  // خطوط القماش
  for (let y = 12; y < H; y += 18) out += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#000" stroke-width="0.5" opacity="0.15"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="background:#f6f4ee;border:1px solid var(--line);border-radius:8px">${out}</svg>`;
}

function viewShading() {
  setHeader(t('shd.title'), '#/shop');
  const d = shadingDraftOf();
  const tab = d.tab;
  const body = tab === 'pleat' ? (() => {
    const rep = pleatReport({ widthCm: d.pleat.w, heightCm: d.pleat.h, direction: d.pleat.direction, leaves: d.pleat.leaves }, state.settings);
    return `<div class="row" style="gap:6px">
        ${PLEAT_DIRECTIONS.map((x) => `<button class="btn${d.pleat.direction === x.key ? ' primary' : ''}" type="button" data-pldir="${esc(x.key)}" style="flex:1">${esc(x.name)}</button>`).join('')}
      </div>
      <div class="row" style="gap:6px;margin-top:8px">
        <button class="btn${d.pleat.leaves === 1 ? ' primary' : ''}" type="button" data-plleaves="1" style="flex:1">${esc(t('shd.oneLeaf'))}</button>
        <button class="btn${d.pleat.leaves === 2 ? ' primary' : ''}" type="button" data-plleaves="2" style="flex:1">${esc(t('shd.twoLeaves'))}</button>
      </div>
      <div class="row" style="gap:6px;margin-top:8px">
        <div style="flex:1"><label>${esc(t('uent.w'))}</label><input data-pl="w" type="text" inputmode="decimal" value="${esc(d.pleat.w)}"></div>
        <div style="flex:1"><label>${esc(t('uent.h'))}</label><input data-pl="h" type="text" inputmode="decimal" value="${esc(d.pleat.h)}"></div>
      </div>
      <div style="margin-top:10px">${pleatSvg(d.pleat.w, d.pleat.h, d.pleat.direction, d.pleat.leaves, d.colour)}</div>
      <div class="sum"><span>${esc(t('shd.lines'))}</span><b>${arDigits(rep.lines)}</b></div>
      <div class="sum"><span>${esc(t('shd.leafWidth'))}</span><b>${arDigits(rep.leafWidthCm)} ${esc(t('uent.cm'))}</b></div>
      <div class="sum"><span>${esc(t('shd.cords'))}</span><b>${arDigits(rep.cords)} · ${arDigits(rep.cordLengthCm)} ${esc(t('uent.cm'))}</b></div>
      <div class="sum"><span>${esc(t('shd.frame'))}</span><b>${arDigits(rep.frameLengthCm)} ${esc(t('uent.cm'))}</b></div>`;
  })() : (() => {
    const rep = awningReport({ widthCm: d.awning.w, heightCm: d.awning.h, count: d.awning.count }, state.settings);
    return `<div class="row" style="gap:6px">
        <div style="flex:1"><label>${esc(t('uent.w'))}</label><input data-aw="w" type="text" inputmode="decimal" value="${esc(d.awning.w)}"></div>
        <div style="flex:1"><label>${esc(t('uent.h'))}</label><input data-aw="h" type="text" inputmode="decimal" value="${esc(d.awning.h)}"></div>
        <div style="width:80px"><label>${esc(t('shd.count'))}</label><input data-aw="count" type="text" inputmode="numeric" value="${esc(d.awning.count)}"></div>
      </div>
      <div style="margin-top:10px">${awningSvg(d.awning.w, d.awning.h, rep.bays, d.colour)}</div>
      <div class="sum"><span>${esc(t('shd.bay'))}</span><b>${arDigits(rep.leatherPerBayCm)} ${esc(t('uent.cm'))}</b></div>
      <div class="sum"><span>${esc(t('shd.leather'))}</span><b>${arDigits(rep.leatherMetres)} ${esc(t('shd.m'))}</b></div>
      <div class="sum"><span>${esc(t('shd.bars'))}</span><b>${arDigits(rep.bars)} ${esc(t('shd.bar'))}</b></div>
      <h2 style="margin-top:12px">${esc(t('shd.cutReport'))}</h2>
      ${rep.cuts.map((c) => `<div class="sum"><span>${esc(c.label)}</span><b>${arDigits(c.lengthCm)} × ${arDigits(c.count)}</b></div>`).join('')}`;
  })();
  view().innerHTML = `
    <div class="card">
      <div class="row" style="gap:6px">
        <button class="btn${tab === 'pleat' ? ' primary' : ''}" type="button" data-shtab="pleat" style="flex:1">${esc(t('shd.pleat'))}</button>
        <button class="btn${tab === 'awning' ? ' primary' : ''}" type="button" data-shtab="awning" style="flex:1">${esc(t('shd.awning'))}</button>
      </div>
    </div>
    <div class="card">
      ${body}
      <div class="row" style="gap:8px;margin-top:12px">
        ${SHADE_COLOURS.map((c) => `<button class="btn" type="button" data-shcolour="${esc(c)}" style="flex:1;background:${esc(c)};color:#fff;border:${d.colour === c ? '3px solid #111' : '1px solid var(--line)'}">${d.colour === c ? '✓' : ''}</button>`).join('')}
      </div>
      <p class="muted" style="font-size:12px">${esc(t('shd.liveNote'))}</p>
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelectorAll('[data-shtab]').forEach((b) => { b.onclick = () => { d.tab = b.dataset.shtab; viewShading(); }; });
  root.querySelectorAll('[data-pldir]').forEach((b) => { b.onclick = () => { d.pleat.direction = b.dataset.pldir; viewShading(); }; });
  root.querySelectorAll('[data-plleaves]').forEach((b) => { b.onclick = () => { d.pleat.leaves = Number(b.dataset.plleaves); viewShading(); }; });
  root.querySelectorAll('[data-shcolour]').forEach((b) => { b.onclick = () => { d.colour = b.dataset.shcolour; viewShading(); }; });
  // كل خانة: الرسم والنتيجة بيتحدّثوا وانت بتكتب (مفيش زرار تحديث)
  root.querySelectorAll('[data-pl],[data-aw]').forEach((el) => {
    numberField(el, () => {
      if (el.dataset.pl) d.pleat[el.dataset.pl] = el.value === '' ? '' : Number(el.value);
      if (el.dataset.aw) d.awning[el.dataset.aw] = el.value === '' ? '' : Number(el.value);
      const svgBox = root.querySelector('.card svg');
      const rep = d.tab === 'pleat'
        ? pleatReport({ widthCm: d.pleat.w, heightCm: d.pleat.h, direction: d.pleat.direction, leaves: d.pleat.leaves }, state.settings)
        : awningReport({ widthCm: d.awning.w, heightCm: d.awning.h, count: d.awning.count }, state.settings);
      if (svgBox) svgBox.outerHTML = d.tab === 'pleat'
        ? pleatSvg(d.pleat.w, d.pleat.h, d.pleat.direction, d.pleat.leaves, d.colour)
        : awningSvg(d.awning.w, d.awning.h, rep.bays, d.colour);
      const sums = root.querySelectorAll('.card .sum');
      if (d.tab === 'pleat') {
        if (sums[0]) sums[0].innerHTML = `<span>${esc(t('shd.lines'))}</span><b>${arDigits(rep.lines)}</b>`;
        if (sums[1]) sums[1].innerHTML = `<span>${esc(t('shd.leafWidth'))}</span><b>${arDigits(rep.leafWidthCm)} ${esc(t('uent.cm'))}</b>`;
      } else {
        if (sums[0]) sums[0].innerHTML = `<span>${esc(t('shd.bay'))}</span><b>${arDigits(rep.leatherPerBayCm)} ${esc(t('uent.cm'))}</b>`;
        if (sums[1]) sums[1].innerHTML = `<span>${esc(t('shd.leather'))}</span><b>${arDigits(rep.leatherMetres)} ${esc(t('shd.m'))}</b>`;
      }
    }, { onDraft: () => {
      // الرسم بيتحدّث مع كل حرف — الأرقام بس هي اللي بتستنى
      if (el.dataset.pl) d.pleat[el.dataset.pl] = el.value === '' ? '' : Number(el.value);
      if (el.dataset.aw) d.awning[el.dataset.aw] = el.value === '' ? '' : Number(el.value);
      const svgBox = root.querySelector('.card svg');
      if (svgBox) svgBox.outerHTML = d.tab === 'pleat'
        ? pleatSvg(d.pleat.w, d.pleat.h, d.pleat.direction, d.pleat.leaves, d.colour)
        : awningSvg(d.awning.w, d.awning.h, awningReport({ widthCm: d.awning.w, heightCm: d.awning.h, count: d.awning.count }, state.settings).bays, d.colour);
    } });
  });
}

// ===== الشيش الحصيرة =====
// نوع الشيشة + نوع الشريحة + المقاس، وتقرير إكسسوارات لكل مقاس (سدة الشريحة من الارتفاع).
function shutterDraftOf() {
  if (!state.shutterDraft) state.shutterDraft = { type: 'hinged', slat: 'std', w: 50, h: 90 };
  if (!Array.isArray(state.shutterList)) state.shutterList = [];
  return state.shutterDraft;
}

function viewShutter() {
  setHeader(t('sh.title'), '#/shop');
  const d = shutterDraftOf();
  const rep = shutterReport({ widthCm: d.w, heightCm: d.h }, state.settings);
  const totalSlats = state.shutterList.reduce((a, x) => a + slatCount(x.h, state.settings), 0);
  view().innerHTML = `
    <div class="card">
      <div class="row" style="gap:6px">
        ${SHUTTER_TYPES.map((ty) => `<button class="btn${d.type === ty.key ? ' primary' : ''}" type="button" data-shtype="${esc(ty.key)}" style="flex:1">${esc(ty.name)}</button>`).join('')}
      </div>
      <div class="field" style="margin-top:8px"><label>${esc(t('sh.slat'))}</label><select id="shSlat">${SLAT_TYPES.map((sl) => `<option value="${esc(sl.key)}" ${d.slat === sl.key ? 'selected' : ''}>${esc(sl.name)}</option>`).join('')}</select></div>
      <div class="row" style="gap:6px;margin-top:8px">
        <div style="flex:1"><label>${esc(t('uent.w'))}</label><input data-shf="w" type="text" inputmode="decimal" value="${esc(d.w)}"></div>
        <div style="flex:1"><label>${esc(t('uent.h'))}</label><input data-shf="h" type="text" inputmode="decimal" value="${esc(d.h)}"></div>
      </div>
      <div class="sum"><span>${esc(t('sh.slats'))}</span><b>${arDigits(rep.slats)}</b></div>
      <div class="sum"><span>${esc(t('sh.pitch'))}</span><b>${arDigits(shutterSettings(state.settings).pitchCm)} ${esc(t('uent.cm'))}</b></div>
    </div>
    <div class="card">
      <h2>${esc(t('sh.report'))}</h2>
      ${rep.rows.map((r) => `<div class="sum"><span>${esc(r.name)}</span><b>${arDigits(r.qty)}</b></div>`).join('')}
      <div class="sum big"><span>${esc(t('sh.total'))}</span><b>${arDigits(rep.total)}</b></div>
    </div>
    <button class="btn primary block" type="button" id="shAdd">${esc(t('sh.add'))}</button>
    ${state.shutterList.length ? `<div class="card" style="margin-top:12px">
      <h2>${esc(t('sh.added'))}</h2>
      ${state.shutterList.map((x, i) => `<div class="item"><div class="grow"><div class="name">${esc((SHUTTER_TYPES.find((ty) => ty.key === x.type) || SHUTTER_TYPES[0]).name)} ${arDigits(x.w)}×${arDigits(x.h)}</div>
        <div class="sub">${esc(t('sh.slats'))}: ${arDigits(slatCount(x.h, state.settings))}</div></div>
        <button class="x" type="button" data-shdel="${i}" aria-label="${esc(t('common.delete'))}">✕</button></div>`).join('')}
      <div class="sum"><span>${esc(t('sh.totalSlats'))}</span><b>${arDigits(totalSlats)}</b></div>
    </div>` : ''}
    <div style="height:12px"></div>`;
  const root = view();
  const live = () => {
    root.querySelectorAll('[data-shf]').forEach((el) => { d[el.dataset.shf] = el.value === '' ? '' : Number(el.value); });
    viewShutter();
  };
  root.querySelectorAll('[data-shf]').forEach((el) => { numberField(el, () => {
    d[el.dataset.shf] = el.value === '' ? '' : Number(el.value);
    const rep2 = shutterReport({ widthCm: d.w, heightCm: d.h }, state.settings);
    const sums = root.querySelectorAll('.card .sum');
    // أول تاب: الشرائح — بنحدّثها بس من غير ما نعيد رسم الخانة اللي بيكتب فيها
    const rowsBox = root.querySelectorAll('.card')[1];
    if (rowsBox) {
      rowsBox.innerHTML = `<h2>${esc(t('sh.report'))}</h2>` +
        rep2.rows.map((r) => `<div class="sum"><span>${esc(r.name)}</span><b>${arDigits(r.qty)}</b></div>`).join('') +
        `<div class="sum big"><span>${esc(t('sh.total'))}</span><b>${arDigits(rep2.total)}</b></div>`;
    }
    if (sums[0]) sums[0].innerHTML = `<span>${esc(t('sh.slats'))}</span><b>${arDigits(rep2.slats)}</b>`;
  }); });
  root.querySelectorAll('[data-shtype]').forEach((b) => { b.onclick = () => { d.type = b.dataset.shtype; viewShutter(); }; });
  const sl = $('#shSlat', root);
  if (sl) sl.onchange = () => { d.slat = sl.value; viewShutter(); };
  const add = $('#shAdd', root);
  if (add) add.onclick = () => { state.shutterList.push({ ...d }); toast(t('sh.addedToast')); viewShutter(); };
  root.querySelectorAll('[data-shdel]').forEach((b) => { b.onclick = () => { state.shutterList.splice(Number(b.dataset.shdel), 1); viewShutter(); }; });
}

// ===== حاسبات الزوايا: الركنة · الدورانات · الشطرات · المنشار =====
// الأرقام كلها من معادلات مكتوبة على الشاشة، مش من تقدير: الفني بيقص عليها.
const ANGLE_TABS = [
  { key: 'arc', name: 'زاوية الدورانات' },
  { key: 'corner', name: 'زاوية الركنة' },
  { key: 'bevel', name: 'زاوية الشطرات' },
  { key: 'saw', name: 'زاوية المنشار' }
];

function angleDraftOf() {
  if (!state.angleDraft) state.angleDraft = { tab: 'arc', chordCm: 50, riseCm: 8, wallAngle: 90, profileMm: 45, pieces: 1 };
  return state.angleDraft;
}

function viewAngles() {
  setHeader(t('ang.title'), '#/shop');
  const d = angleDraftOf();
  const tab = d.tab;
  const needsNumber = (v) => v === '' || !Number.isFinite(Number(v));
  const calc = () => {
    if (tab === 'arc') {
      if (needsNumber(d.chordCm) || needsNumber(d.riseCm)) return `<p class="note">${esc(t('calc.typeNumber'))}</p>`;
      const c = Number(d.chordCm) || 0;
      const h = Number(d.riseCm) || 0;
      if (!(c > 0) || !(h > 0)) return `<p class="note">${esc(t('calc.typeNumber'))}</p>`;
      const r = (c * c / 4 + h * h) / (2 * h);
      const theta = 2 * Math.asin(Math.min(1, c / (2 * r)));
      const thetaDeg = theta * 180 / Math.PI;
      const arcCm = r * theta;
      const cutDeg = 180 - thetaDeg;
      return `
        <div class="sum"><span>${esc(t('ang.radius'))}</span><b>${arDigits(Math.round(r * 100) / 100)} ${esc(t('uent.cm'))}</b></div>
        <div class="sum"><span>${esc(t('ang.arcAngle'))}</span><b>${arDigits(Math.round(thetaDeg * 10) / 10)}°</b></div>
        <div class="sum"><span>${esc(t('ang.arcLen'))}</span><b>${arDigits(Math.round(arcCm * 10) / 10)} ${esc(t('uent.cm'))}</b></div>
        <div class="sum"><span>${esc(t('ang.cutAngle'))}</span><b>${arDigits(Math.round(cutDeg * 10) / 10)}°</b></div>
        <div class="card" style="margin-top:10px;background:#f6f4ee">
          <div class="muted" style="font-size:12px">${esc(t('ang.formula'))}</div>
          <div class="muted" style="font-size:12px;margin-top:6px"><bdi dir="ltr" data-latin>R = (c² + 4h²) / (8h) · θ = 2·arcsin(c / 2R) · L = R × θ · cut = 180° − θ</bdi></div>
        </div>
        <p class="note" style="margin-top:8px">${esc(t('ang.rollNote'))}</p>`;
    }
    if (needsNumber(d.wallAngle)) return `<p class="note">${esc(t('calc.typeNumber'))}</p>`;
    const wall = Number(d.wallAngle) || 90;
    if (tab === 'corner') {
      const cut = wall / 2;
      return `
        <div class="sum"><span>${esc(t('ang.cutEach'))}</span><b>${arDigits(Math.round(cut * 10) / 10)}°</b></div>
        <div class="sum"><span>${esc(t('ang.cornerArea'))}</span><b>${arDigits(cornerAreaCm2(state.settings))} ${esc(t('kit.cm2'))}</b></div>
        <p class="muted" style="font-size:12px">${esc(t('ang.cornerNote'))}</p>`;
    }
    if (tab === 'bevel') {
      const w = Number(d.profileMm) || 0;
      if (!(w > 0)) return `<p class="note">${esc(t('calc.typeNumber'))}</p>`;
      let allow = null; let err = '';
      try { allow = miterAllowanceMm(state.settings, w, wall); } catch (e) { err = e.message; }
      return `${allow != null ? `<div class="sum"><span>${esc(t('ang.allowance'))}</span><b>${arDigits(allow)} ${esc(t('kit.mm'))}</b></div>` : `<p class="muted" style="color:#b03030">${esc(err)}</p>`}
        <p class="muted" style="font-size:12px">${esc(t('ang.bevelNote'))}</p>`;
    }
    const saw = 90 - wall / 2;
    return `<div class="sum"><span>${esc(t('ang.sawAngle'))}</span><b>${arDigits(Math.round(saw * 10) / 10)}°</b></div>
      <p class="muted" style="font-size:12px">${esc(t('ang.sawNote'))}</p>`;
  };
  const inputs = tab === 'arc'
    ? `<div class="row"><div style="flex:1"><label>${esc(t('ang.chord'))}</label><input data-af="chordCm" type="text" inputmode="decimal" value="${esc(d.chordCm)}"></div>
        <div style="flex:1"><label>${esc(t('ang.rise'))}</label><input data-af="riseCm" type="text" inputmode="decimal" value="${esc(d.riseCm)}"></div></div>`
    : tab === 'bevel'
      ? `<div class="row"><div style="flex:1"><label>${esc(t('ang.wallAngle'))}</label><input data-af="wallAngle" type="text" inputmode="decimal" value="${esc(d.wallAngle)}"></div>
          <div style="flex:1"><label>${esc(t('ang.profile'))}</label><input data-af="profileMm" type="text" inputmode="decimal" value="${esc(d.profileMm)}"></div></div>`
      : `<div class="field"><label>${esc(t('ang.wallAngle'))}</label><input data-af="wallAngle" type="text" inputmode="decimal" value="${esc(d.wallAngle)}"></div>`;
  view().innerHTML = `
    <div class="card">
      <div class="row" style="gap:6px;flex-wrap:wrap">
        ${ANGLE_TABS.map((x) => `<button class="btn${tab === x.key ? ' primary' : ''}" type="button" data-atab="${esc(x.key)}" style="flex:1;min-width:110px">${esc(x.name)}</button>`).join('')}
      </div>
    </div>
    <div class="card">${inputs}<div id="angOut">${calc()}</div></div>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelectorAll('[data-atab]').forEach((b) => { b.onclick = () => { d.tab = b.dataset.atab; viewAngles(); }; });
  root.querySelectorAll('[data-af]').forEach((el) => {
    numberField(el, (v) => {
      d[el.dataset.af] = v;
      const out = $('#angOut', root);
      if (out) out.innerHTML = calc();
    });
  });
}

// ===== الوحدات المجمعة: قوالب محفوظة =====
// المستخدم بيبني وحدة من أجزاء (جنب/رف/أرضية/ظهرية/درفة…) ويحفظها كقالب،
// وبعدين يستخدمها في أي أمر من غير ما يكتب المقاسات تاني. القوالب على الجهاز.
function unitTemplatesOf() {
  if (!state.tplDraft) state.tplDraft = { name: '', parts: [{ role: 'side', name: '', wCm: '', hCm: '', count: 2 }] };
  return (state.settings && Array.isArray(state.settings.unitTemplates)) ? state.settings.unitTemplates : [];
}

function viewUnitTemplates() {
  setHeader(t('tpl.title'), '#/unit');
  const list = unitTemplatesOf();
  const d = state.tplDraft;
  view().innerHTML = `
    <div class="card">
      <h2>${esc(t('tpl.title'))}</h2>
      <p class="muted" style="font-size:12px">${esc(t('tpl.hint'))}</p>
      ${list.length ? list.map((tpl) => `<div class="item">
        <div class="grow"><div class="name">${esc(tpl.name)}</div>
          <div class="sub">${esc(templateSummary(tpl))} · ${arDigits(Math.round(templateAreaCm2(tpl) / 100) / 10)} ${esc(t('uent.m2'))}</div></div>
        <button class="btn" type="button" data-tpluse="${esc(tpl.id)}">${esc(t('tpl.use'))}</button>
        <button class="x" type="button" data-tpldel="${esc(tpl.id)}" aria-label="${esc(t('common.delete'))}">✕</button>
      </div>`).join('') : `<div class="empty">${esc(t('tpl.none'))}</div>`}
    </div>
    <div class="card">
      <h2>${esc(t('tpl.new'))}</h2>
      <div class="field"><label>${esc(t('tpl.name'))}</label><input id="tplName" value="${esc(d.name)}" placeholder="${esc(t('tpl.namePh'))}"></div>
      ${d.parts.map((p, i) => `<div class="row" style="gap:6px;margin-bottom:6px" data-tprow="${i}">
        <select data-tpf="role" data-i="${i}" style="flex:1.2">${PART_ROLES.map((r) => `<option value="${esc(r.key)}" ${p.role === r.key ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select>
        <input data-tpf="wCm" data-i="${i}" type="text" inputmode="decimal" value="${esc(p.wCm)}" style="flex:1" placeholder="${esc(t('uent.w'))}">
        <input data-tpf="hCm" data-i="${i}" type="text" inputmode="decimal" value="${esc(p.hCm)}" style="flex:1" placeholder="${esc(t('uent.h'))}">
        <input data-tpf="count" data-i="${i}" type="text" inputmode="numeric" value="${esc(p.count)}" style="width:52px" placeholder="×">
        <button class="x" type="button" data-tpdel="${i}" aria-label="${esc(t('common.delete'))}">✕</button>
      </div>`).join('')}
      <button class="btn block" type="button" id="tpAdd" style="margin-top:8px">${esc(t('tpl.addPart'))}</button>
      <button class="btn primary block" type="button" id="tpSave" style="margin-top:8px">${esc(t('tpl.save'))}</button>
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  const read = () => {
    const nm = $('#tplName', root); if (nm) d.name = nm.value;
    root.querySelectorAll('[data-tpf]').forEach((el) => {
      const i = Number(el.dataset.i); const f = el.dataset.tpf;
      d.parts[i][f] = f === 'role' ? el.value : (el.value === '' ? '' : Number(el.value));
    });
  };
  root.querySelectorAll('input,select').forEach((el) => { el.onchange = () => { read(); viewUnitTemplates(); }; });
  root.querySelectorAll('[data-tpdel]').forEach((b) => { b.onclick = () => { read(); d.parts.splice(Number(b.dataset.tpdel), 1); viewUnitTemplates(); }; });
  const add = $('#tpAdd', root);
  if (add) add.onclick = () => { read(); d.parts.push({ role: 'shelf', name: '', wCm: '', hCm: '', count: 1 }); viewUnitTemplates(); };
  const save = $('#tpSave', root);
  if (save) save.onclick = async () => {
    read();
    const tpl = unitTemplate({ name: d.name, parts: d.parts });
    if (!tpl.parts.length) { toast(t('tpl.needPart')); return; }
    state.settings.unitTemplates = [...unitTemplatesOf(), tpl];
    await saveWorkshop();
    state.tplDraft = { name: '', parts: [{ role: 'side', name: '', wCm: '', hCm: '', count: 2 }] };
    toast(t('tpl.saved'));
    route();
  };
  root.querySelectorAll('[data-tpldel]').forEach((b) => {
    b.onclick = async () => {
      state.settings.unitTemplates = unitTemplatesOf().filter((x) => x.id !== b.dataset.tpldel);
      await saveWorkshop(); toast(t('tpl.deleted')); route();
    };
  });
  root.querySelectorAll('[data-tpluse]').forEach((b) => {
    b.onclick = () => {
      const tpl = unitTemplatesOf().find((x) => x.id === b.dataset.tpluse);
      if (!tpl) return;
      // القالب بيتحوّل لقطع في شاشة تقسيم الألواح — نفس المحرك اللي بيرص
      state.sheetDraft = {
        sheet: (state.sheetDraft && state.sheetDraft.sheet) || { wCm: 244, hCm: 122, kerfMm: 4, grain: 'none' },
        pieces: tpl.parts.filter((p) => p.wCm > 0 && p.hCm > 0).map((p) => ({
          name: (PART_ROLES.find((r) => r.key === p.role) || { name: p.name }).name,
          wCm: p.wCm, hCm: p.hCm, count: p.count
        }))
      };
      location.hash = '#/sheets';
    };
  });
}

// ===== إعدادات وحدات المطبخ =====
function viewKitchenSettings() {
  setHeader(t('kitset.title'), '#/settings');
  const k = kitchenSettings(state.settings);
  const sel = (key, cur) => (String(cur) === String(key) ? 'selected' : '');
  const opts = (list) => list.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('');
  const door = doorSize(60, 85, state.settings);
  view().innerHTML = `
    <div class="card">
      <h2>${esc(t('kitset.unit'))}</h2>
      <div class="field"><label>${esc(t('kit.type'))}</label><select id="kUnitType">${opts(KITCHEN_OPTIONS.unitType)}</select></div>
      <div class="field"><label>${esc(t('kit.assembly'))}</label><select id="kAssembly">${opts(KITCHEN_OPTIONS.assembly)}</select></div>
      <div class="field"><label>${esc(t('kit.drawerTrim'))}</label><select id="kDrawerTrim">${opts(KITCHEN_OPTIONS.drawerTrim)}</select></div>
      <div class="field"><label>${esc(t('kit.shelfProfile'))}</label><select id="kShelfProfile">${opts(KITCHEN_OPTIONS.shelfProfile)}</select></div>
      <div class="field"><label>${esc(t('kit.doorProfile'))}</label><select id="kDoorProfile">${opts(KITCHEN_OPTIONS.doorProfile)}</select></div>
    </div>
    <div class="card">
      <h2>${esc(t('kit.doorTrim'))}</h2>
      <div class="row">
        <div style="flex:1"><label>${esc(t('kit.trim'))}</label><input id="kTrim" type="text" inputmode="decimal" value="${esc(k.trimMm)}"></div>
        <div style="flex:1"><label>${esc(t('kit.trimW'))}</label><input id="kTrimW" type="text" inputmode="decimal" value="${esc(k.doorWidthTrimMm)}"></div>
        <div style="flex:1"><label>${esc(t('kit.trimH'))}</label><input id="kTrimH" type="text" inputmode="decimal" value="${esc(k.doorHeightTrimMm)}"></div>
      </div>
      <div class="sum"><span>${esc(t('kit.doorPreview'))}</span><b>${esc(String(door.wCm))} × ${esc(String(door.hCm))} ${esc(t('kit.cm'))}</b></div>
      <p class="muted" style="font-size:12px">${esc(t('kit.doorNote'))}</p>
    </div>
    <div class="card">
      <h2>${esc(t('kit.options'))}</h2>
      <label class="row" style="align-items:center;gap:8px"><input id="kDiff" type="checkbox" ${k.diffThickness ? 'checked' : ''} style="width:auto"> <span>${esc(t('kit.diffThickness'))}</span></label>
      ${k.diffThickness ? `<div class="row" style="margin-top:8px">
        ${['side', 'shelf', 'floor', 'back', 'door'].map((part) => `<div style="flex:1"><label>${esc(t('kit.th.' + part))}</label><input data-th="${part}" type="text" inputmode="decimal" value="${esc(k.thicknessMm[part])}"></div>`).join('')}
      </div>` : `<div class="sum"><span>${esc(t('kit.th.shelf'))}</span><b>${arDigits(partThicknessMm('shelf', state.settings))} ${esc(t('kit.mm'))}</b></div>`}
      <div class="field" style="margin-top:8px"><label>${esc(t('kitset.filler'))}</label><input id="kFiller" type="text" inputmode="decimal" value="${esc(k.fillerGapCm)}"></div>
      <div class="field"><label>${esc(t('kitset.sashSize'))}</label><input id="kSashSize" type="text" inputmode="decimal" value="${esc(k.sashSizeCm)}"></div>
      <label class="row" style="align-items:center;gap:8px;margin-top:8px"><input id="kBarInCut" type="checkbox" ${k.barInCut ? 'checked' : ''} style="width:auto"> <span>${esc(t('kitset.barInCut'))}</span></label>
      <label class="row" style="align-items:center;gap:8px;margin-top:8px"><input id="kHandle" type="checkbox" ${k.integratedHandle ? 'checked' : ''} style="width:auto"> <span>${esc(t('kit.handle'))}</span></label>
      <label class="row" style="align-items:center;gap:8px;margin-top:8px"><input id="kLow" type="checkbox" ${k.lowClearance ? 'checked' : ''} style="width:auto"> <span>${esc(t('kit.lowClearance'))}</span></label>
    </div>
    <div class="card">
      <h2>${esc(t('kit.corner'))}</h2>
      <div class="row">
        <div style="flex:1"><label>${esc(t('kit.cornerL'))}</label><input id="kcL" type="text" inputmode="decimal" value="${esc(k.corner.lengthCm)}"></div>
        <div style="flex:1"><label>${esc(t('kit.cornerW'))}</label><input id="kcW" type="text" inputmode="decimal" value="${esc(k.corner.widthCm)}"></div>
        <div style="flex:1"><label>${esc(t('kit.cornerH'))}</label><input id="kcH" type="text" inputmode="decimal" value="${esc(k.corner.heightCm)}"></div>
      </div>
      <div class="field"><label>${esc(t('kit.wallAngle'))}</label><input id="kcAngle" type="text" inputmode="decimal" value="${esc(k.corner.wallAngleDeg)}"></div>
      <div class="sum"><span>${esc(t('kit.cornerArea'))}</span><b>${arDigits(cornerAreaCm2(state.settings))} ${esc(t('kit.cm2'))}</b></div>
    </div>
    <button class="btn primary block" type="button" id="kSave">${esc(t('common.save'))}</button>
    <div style="height:12px"></div>`;
  const root = view();
  // القيم المعروضة بتتحدد من الإعدادات المحفوظة
  const setSel = (id, val) => { const el = $('#' + id, root); if (el) el.value = val; };
  setSel('kUnitType', k.unitType); setSel('kAssembly', k.assembly); setSel('kDrawerTrim', k.drawerTrim);
  setSel('kShelfProfile', k.shelfProfile); setSel('kDoorProfile', k.doorProfile);
  $('#kSave', root).onclick = async () => {
    const val = (id) => { const el = $('#' + id, root); return el ? el.value : ''; };
    const chk = (id) => { const el = $('#' + id, root); return !!(el && el.checked); };
    const th = { ...k.thicknessMm };
    root.querySelectorAll('[data-th]').forEach((el) => { th[el.dataset.th] = Number(el.value) || 0; });
    state.settings.kitchen = {
      unitType: val('kUnitType'), assembly: val('kAssembly'), drawerTrim: val('kDrawerTrim'),
      shelfProfile: val('kShelfProfile'), doorProfile: val('kDoorProfile'),
      trimMm: Number(val('kTrim')) || 0, doorWidthTrimMm: Number(val('kTrimW')) || 0, doorHeightTrimMm: Number(val('kTrimH')) || 0,
      diffThickness: chk('kDiff'), thicknessMm: th,
      fillerGapCm: Number(val('kFiller')) || 0,
      sashSizeCm: Number(val('kSashSize')) || 0,
      barInCut: chk('kBarInCut'),
      integratedHandle: chk('kHandle'), lowClearance: chk('kLow'),
      corner: { lengthCm: Number(val('kcL')) || 0, widthCm: Number(val('kcW')) || 0, heightCm: Number(val('kcH')) || 0, wallAngleDeg: Number(val('kcAngle')) || 90 }
    };
    await saveWorkshop();
    toast(t('kit.saved'));
    route();
  };
  root.querySelectorAll('input[type=checkbox]').forEach((el) => { el.onchange = () => { $('#kSave', root).dataset.dirty = '1'; route(); }; });
}

// ===== تقسيم الألواح (٢D) =====
// نفس محرك sheets.js اللي بيحسب تكلفة الشغل بالألواح — هنا بيتعرض على الشاشة:
// كل لوح برسم ملون، والهالك بالسنتيمتر المربع، وقايمة القطع.
const SHEET_COLORS = ['#1f6f6b', '#c98a2b', '#4a6fa5', '#8a5a9e', '#2f855a', '#b45309', '#7a6a58', '#a03b3b'];

function sheetDraftOf() {
  if (!state.sheetDraft) {
    state.sheetDraft = {
      sheet: { wCm: 244, hCm: 122, kerfMm: 4, grain: 'none' },
      pieces: [
        { name: t('sheet.piece.default'), wCm: 60, hCm: 72, count: 2 },
        { name: t('sheet.piece.shelf'), wCm: 56, hCm: 30, count: 2 }
      ]
    };
  }
  return state.sheetDraft;
}

/** قطع مطبخ جاهزة من مقاس الوحدة: جنبين + أرفف + ظهرية + درف. */
function kitchenPieces(wCm, hCm, dCm) {
  const t2 = 1.8; // سماكة اللوح سم
  const shelf = Math.max(1, Math.round(hCm / 40));
  return [
    { name: t('sheet.piece.side'), wCm: dCm, hCm, count: 2 },
    { name: t('sheet.piece.shelf'), wCm: dCm - t2 * 2, hCm: wCm - t2 * 2, count: shelf },
    { name: t('sheet.piece.back'), wCm, hCm, count: 1 },
    { name: t('sheet.piece.door'), wCm: Math.round(wCm / 2), hCm: Math.round(hCm / 2), count: 2 }
  ];
}

function viewSheets() {
  setHeader(t('sheet.title'), '#/shop');
  const d = sheetDraftOf();
  const s = d.sheet;
  let res = null; let err = '';
  try {
    const pieces = [];
    let skipped = 0;
    for (const p of d.pieces) {
      const wMm = Math.round((Number(p.wCm) || 0) * 10);
      const hMm = Math.round((Number(p.hCm) || 0) * 10);
      const n = Number(p.count) || 0;
      // سطر لسه فاضي أو ناقص مقاس: بنسيبه بدل ما الشاشة كلها تقف
      if (!(wMm > 0) || !(hMm > 0) || !(n > 0)) { skipped++; continue; }
      for (let i = 0; i < n; i++) pieces.push({ wMm, hMm, label: p.name });
    }
    d.skipped = skipped;
    if (pieces.length) res = nestSheets(pieces, { wMm: Math.round(s.wCm * 10), hMm: Math.round(s.hCm * 10), kerfMm: Number(s.kerfMm) || 0, grain: s.grain });
  } catch (e) { err = e.message; }
  const sheetWmm = Math.round(s.wCm * 10); const sheetHmm = Math.round(s.hCm * 10);
  const svgOf = (sheet) => {
    const piecesSvg = (sheet.pieces || []).map((pc, i) => {
      const x = (pc.x / sheetWmm) * 300;
      const y = (pc.y / sheetHmm) * 150;
      const w = (pc.wMm / sheetWmm) * 300;
      const h = (pc.hMm / sheetHmm) * 150;
      const colour = SHEET_COLORS[i % SHEET_COLORS.length];
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${colour}" stroke="#fff" stroke-width="0.7" opacity="0.9"><title>${esc(pc.label || '')} ${Math.round(pc.wMm / 10)}×${Math.round(pc.hMm / 10)}</title></rect>`;
    }).join('');
    return `<svg viewBox="0 0 300 150" width="100%" style="background:#f6f4ee;border:1px solid var(--line);border-radius:8px">${piecesSvg}</svg>`;
  };
  view().innerHTML = `
    <div class="card">
      <h2>${esc(t('sheet.title'))}</h2>
      <p class="muted" style="font-size:12px">${esc(t('sheet.hint'))}</p>
      <div class="row">
        <div style="flex:1"><label>${esc(t('sheet.w'))}</label><input id="shW" type="text" inputmode="decimal" value="${esc(s.wCm)}"></div>
        <div style="flex:1"><label>${esc(t('sheet.h'))}</label><input id="shH" type="text" inputmode="decimal" value="${esc(s.hCm)}"></div>
      </div>
      <div class="row" style="margin-top:8px">
        <div style="flex:1"><label>${esc(t('sheet.kerf'))}</label><input id="shKerf" type="text" inputmode="decimal" value="${esc(s.kerfMm)}"></div>
        <div style="flex:1"><label>${esc(t('sheet.grain'))}</label><select id="shGrain">
          <option value="none" ${s.grain === 'none' ? 'selected' : ''}>${esc(t('sheet.grain.none'))}</option>
          <option value="w" ${s.grain === 'w' ? 'selected' : ''}>${esc(t('sheet.grain.w'))}</option>
          <option value="h" ${s.grain === 'h' ? 'selected' : ''}>${esc(t('sheet.grain.h'))}</option>
        </select></div>
      </div>
    </div>
    <div class="card">
      <h2>${esc(t('sheet.pieces'))}</h2>
      ${d.pieces.map((p, i) => `<div class="row" style="gap:6px;margin-bottom:6px" data-piece="${i}">
        <input data-pf="name" data-i="${i}" value="${esc(p.name)}" style="flex:2" placeholder="${esc(t('sheet.piece.name'))}">
        <input data-pf="wCm" data-i="${i}" type="text" inputmode="decimal" value="${esc(p.wCm)}" style="flex:1" placeholder="${esc(t('sheet.pw'))}">
        <input data-pf="hCm" data-i="${i}" type="text" inputmode="decimal" value="${esc(p.hCm)}" style="flex:1" placeholder="${esc(t('sheet.ph'))}">
        <input data-pf="count" data-i="${i}" type="text" inputmode="numeric" value="${esc(p.count)}" style="width:54px" placeholder="×">
        <button class="x" type="button" data-pdel="${i}" aria-label="${esc(t('common.delete'))}">✕</button>
      </div>`).join('')}
      <button class="btn block" type="button" id="pAdd" style="margin-top:8px">${esc(t('sheet.piece.add'))}</button>
      <button class="btn block" type="button" id="pKitchen" style="margin-top:8px">${esc(t('sheet.kitchen'))}</button>
    </div>
    ${err ? `<div class="card"><p class="muted" style="color:#b03030">${esc(err)}</p></div>` : ''}
    ${res ? `<div class="card">
      <h2>${esc(t('sheet.result'))}</h2>
      <div class="row" style="gap:6px;margin-bottom:8px">
        <button class="btn" type="button" id="sheetPrint" style="flex:1">${esc(t('sheet.print'))}</button>
        <button class="btn" type="button" id="sheetXlsx" style="flex:1">${esc(t('sheet.excel'))}</button>
      </div>
      <div class="sum"><span>${esc(t('sheet.count'))}</span><b>${arDigits(res.sheetCount)}</b></div>
      <div class="sum"><span>${esc(t('sheet.waste'))}</span><b>${arDigits(res.wastePct)}٪</b></div>
      <div class="sum"><span>${esc(t('sheet.wasteCm2'))}</span><b>${arDigits(Math.round((res.sheetAreaMm2 - res.usedAreaMm2) / 100))}</b></div>
      ${d.skipped ? `<p class="muted" style="font-size:12px">${esc(t('sheet.skipped', { n: arDigits(d.skipped) }))}</p>` : ''}
      ${res.sheets.map((sh, i) => `<div style="margin-top:10px">
        <div class="muted" style="font-size:12px">${esc(t('sheet.sheetNo', { n: arDigits(i + 1) }))} · ${arDigits(Math.round((sh.wastePct || 0)))}٪ ${esc(t('sheet.wasteWord'))}</div>
        ${svgOf(sh)}
      </div>`).join('')}
    </div>` : ''}
    <div style="height:12px"></div>`;
  const root = view();
  const read = () => {
    root.querySelectorAll('[data-pf]').forEach((el) => {
      const i = Number(el.dataset.i); const f = el.dataset.pf;
      d.pieces[i][f] = f === 'name' ? el.value : (el.value === '' ? '' : Number(el.value));
    });
    const w = $('#shW', root); const h = $('#shH', root); const k = $('#shKerf', root); const g = $('#shGrain', root);
    if (w) d.sheet.wCm = Number(w.value) || 0;
    if (h) d.sheet.hCm = Number(h.value) || 0;
    if (k) d.sheet.kerfMm = Number(k.value) || 0;
    if (g) d.sheet.grain = g.value;
  };
  root.querySelectorAll('input,select').forEach((el) => { el.onchange = () => { read(); viewSheets(); }; });
  root.querySelectorAll('[data-pdel]').forEach((b) => { b.onclick = () => { read(); d.pieces.splice(Number(b.dataset.pdel), 1); viewSheets(); }; });
  const add = $('#pAdd', root);
  if (add) add.onclick = () => { read(); d.pieces.push({ name: '', wCm: '', hCm: '', count: 1 }); viewSheets(); };
  const kit = $('#pKitchen', root);
  if (kit) kit.onclick = () => { read(); d.pieces.push(...kitchenPieces(60, 72, 32)); viewSheets(); };
  // تصدير: نفس أرقام الشاشة، من غير حساب تاني
  const planRows = () => {
    const rows = [];
    if (!res) return rows;
    res.sheets.forEach((sh, i) => {
      (sh.pieces || []).forEach((pc) => rows.push({
        sheet: i + 1, name: pc.label || '', w: Math.round(pc.wMm / 10), h: Math.round(pc.hMm / 10),
        x: Math.round(pc.x / 10), y: Math.round(pc.y / 10), rot: pc.rotated ? '✓' : ''
      }));
    });
    return rows;
  };
  const pr = $('#sheetPrint', root);
  if (pr) pr.onclick = () => {
    const rows = planRows();
    const doc = printDocument({
      kind: 'quote',
      settings: state.settings,
      lang: state.docLang || getLang(),
      title: t('sheet.title'),
      meta: [
        { label: t('sheet.w'), value: String(s.wCm) },
        { label: t('sheet.h'), value: String(s.hCm) },
        { label: t('sheet.kerf'), value: String(s.kerfMm) }
      ],
      head: [t('sheet.col.sheet'), t('sheet.piece.name'), t('sheet.col.w'), t('sheet.col.h'), 'X', 'Y', t('sheet.col.rot')],
      rows: rows.map((r) => [String(r.sheet), r.name, String(r.w), String(r.h), String(r.x), String(r.y), r.rot]),
      totals: [
        { label: t('sheet.count'), value: String(res.sheetCount) },
        { label: t('sheet.waste'), value: `${res.wastePct}٪` },
        { label: t('sheet.wasteCm2'), value: String(Math.round((res.sheetAreaMm2 - res.usedAreaMm2) / 100)) }
      ],
      note: t('sheet.printNote')
    });
    openPrintDoc(doc);
  };
  const xl = $('#sheetXlsx', root);
  if (xl) xl.onclick = () => {
    const rows = planRows();
    const csv = toCSV(
      [t('sheet.col.sheet'), t('sheet.piece.name'), t('sheet.col.w'), t('sheet.col.h'), 'X', 'Y', t('sheet.col.rot')],
      rows.map((r) => [r.sheet, r.name, r.w, r.h, r.x, r.y, r.rot])
    );
    const blob = new Blob([csvBlobText(csv)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = csvFileName(t('sheet.title'), todayISO());
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast(`${t('sheet.title')}: ${arDigits(rows.length)} ${t('sheet.col.row')}`);
  };
}

function viewSubscribe() {
  setHeader(t('pro.current'), '#/settings');
  const st = licenseState(state.settings);
  const fp = state.fingerprint || '';
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>${esc(t('pro.current'))}</span><b>${st.pro ? esc(t('pro.paid')) : esc(t('pro.free'))}</b></div>
      ${st.pro ? `<div class="sum"><span>${esc(t('pro.plan'))}</span><b>${esc(st.plan)}</b></div>
        <div class="sum"><span>${esc(st.exp ? t('pro.expires') : t('pro.duration'))}</span><b>${st.exp ? `<bdi dir="ltr" data-latin>${esc(st.exp)}</bdi>` : esc(t('pro.open'))}</b></div>` : ''}
      ${st.expired ? `<p class="muted" style="color:#b45309">${esc(t('pro.expired'))}</p>` : ''}
      <p class="muted" style="font-size:12px">${esc(t('pro.freeIncludes'))}</p>
    </div>
    <div class="card">
      <h2>${esc(t('pro.deviceCode'))}</h2>
      <p class="muted">${esc(t('pro.deviceHint'))}</p>
      <div class="sum"><span>${esc(t('pro.deviceCode'))}</span><b><bdi dir="ltr" data-latin>${esc(shortCode(fp) || '—')}</bdi></b></div>
      <button class="btn block" id="copyFp" type="button" style="margin-top:8px">${esc(t('pro.copy'))}</button>
    </div>
    <div class="card">
      <h2>${esc(t('pro.activateTitle'))}</h2>
      <p class="muted" style="font-size:12px">${esc(t('pro.activateHint'))}</p>
      <div class="field"><label>${esc(t('pro.codeLabel'))}</label>
        <textarea id="licCode" rows="3" style="width:100%;font-family:monospace" placeholder="WSH1...."></textarea></div>
      <button class="btn primary block" id="licGo" type="button">${esc(t('pro.activate'))}</button>
      <p class="muted" id="licOut" style="margin-top:8px"></p>
    </div>
    <div class="card">
      <h2>${esc(t('pro.features'))}</h2>
      <ul style="margin:0;padding-inline-start:18px">
        ${Object.values(PRO_FEATURES).map((n) => `<li>${esc(n)}</li>`).join('')}
      </ul>
    </div>`;
  const root = view();
  $('#copyFp', root).onclick = async () => {
    try { await navigator.clipboard.writeText(fp); toast(t('pro.copied')); } catch (err) { void err; toast(shortCode(fp)); }
  };
  $('#licGo', root).onclick = async () => {
    const out = $('#licOut', root);
    const code = ($('#licCode', root).value || '').trim();
    out.textContent = t('pro.checking');
    const res = await verifyCode(code, state.fingerprint);
    if (!res.ok) {
      out.textContent = t(`pro.why.${res.why}`);
      return;
    }
    state.settings.license = { code, payload: res.payload, at: new Date().toISOString() };
    await saveWorkshop();
    state.license = licenseState(state.settings);
    toast(t('pro.ok'));
    route();
  };
}

function viewUsers() {
  setHeader('المستخدمين والصلاحيات', '#/shop');
  const users = usersOf(state.settings);
  const me = currentUser();
  const locked = lockEnabled(state.settings);
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>الحالة</span><b>${locked ? 'مقفول' : 'مفتوح من غير بين'}</b></div>
      <div class="sum"><span>الداخل دلوقتي</span><span>${esc(me ? `${me.name} · ${roleName(me.role)}` : 'من غير مستخدم')}</span></div>
      ${locked ? '<button class="btn block" id="lockNow" style="margin-top:10px">اقفل البرنامج</button>' : ''}
    </div>
    <div class="list">
      ${users.length ? users.map((u) => `<div class="item">
        <div class="grow"><div class="name">${esc(u.name || 'بدون اسم')}</div>
          <div class="sub">${esc(roleName(u.role))} · ${u.pinHash ? 'عنده بين' : 'بدون بين'}</div></div>
        ${canRemoveUser(state.settings, u.id) ? `<button class="btn" data-del="${esc(u.id)}">حذف</button>` : '<span class="muted">مقفّل</span>'}
      </div>`).join('') : '<div class="empty">مفيش مستخدمين لسه. البرنامج بيفتح على صلاحية صاحب الورشة.</div>'}
    </div>
    ${hasPro(state.settings, 'users') ? '' : proGate('users', { hint: t('pro.hint.users') })}
    <div class="card">
      <h2>${t('own.title')}</h2>
      <div class="sum"><span>${t('own.owner')}</span><span>${esc(ownerLabel())}</span></div>
      <div class="sum"><span>${t('own.status')}</span><b>${ownerPin(state.settings) ? t('own.hasPin') : t('own.noPin')}</b></div>
      <div class="field"><label>${t('own.field')}</label>
        <input id="ownPin" type="password" inputmode="numeric" autocomplete="off" placeholder="••••"></div>
      <button class="btn primary block" id="ownSave" style="margin-top:8px">${t('own.save')}</button>
      <div class="muted" id="ownOut" style="margin-top:8px"></div>
    </div>
    <div class="card" ${hasPro(state.settings, 'users') ? '' : 'hidden'}>
      <h2>مستخدم جديد</h2>
      <div class="field"><label>الاسم *</label><input id="uName" placeholder="مثال: محمود المحاسب"></div>
      <div class="field"><label>الصلاحية</label><select id="uRole">
        ${ROLES.map((r) => `<option value="${esc(r.key)}">${esc(r.name)}</option>`).join('')}
      </select></div>
      <div class="field"><label>بين (٤ أرقام أو أكتر — فاضي = بدون قفل)</label>
        <input id="uPin" type="password" inputmode="numeric" autocomplete="off" placeholder="••••"></div>
      <button class="btn primary block" id="uAdd" style="margin-top:8px">+ إضافة</button>
      <div class="muted" id="uOut" style="margin-top:8px"></div>
    </div>
    <div class="card">
      <h2>كل دور بيشوف إيه</h2>
      <div class="sum"><span>صاحب الورشة</span><span>كل الشاشات</span></div>
      <div class="sum"><span>محاسب</span><span>أوامر، عملاء، فواتير، تحصيل، موردين، خزنة، تقارير، مخزون</span></div>
      <div class="sum"><span>فني</span><span>أوامر، تصميم، قص، عملاء، صنايعية، صيانة</span></div>
      <div class="sum"><span>أمين مخزن</span><span>مخزون، فواتير شراء، موردين، أوامر</span></div>
    </div>
    <p class="note" style="margin:8px 4px 24px">القفل ده قفل استخدام: بيمنع اللي واقف على الجهاز من إنه يفتح شاشات مش من شغله. مش تشفير — البيانات محفوظة على الجهاز، وأي حد بيفتح أدوات المتصفح يقدر يشوفها. لو عايز سرية حقيقية، دي حاجة تانية.</p>`;
  const root = view();
  const b = $('#lockNow', root);
  if (b) b.onclick = () => { session.userId = null; session.role = 'owner'; location.hash = '#/'; route(); };
  root.querySelectorAll('[data-del]').forEach((el) => {
    el.onclick = async () => {
      removeUser(state.settings, el.dataset.del);
      await saveWorkshop();
      await db.saveSettings(state.settings);
      if (session.userId === el.dataset.del) { session.userId = null; session.role = 'owner'; }
      viewUsers();
    };
  });
  $('#ownSave', root).onclick = async () => {
    const pin = $('#ownPin', root).value.trim();
    if (pin && pin.length < 4) { $('#ownOut', root).textContent = t('own.shortPin'); return; }
    await setOwnerPin(state.settings, pin || '');
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast(pin ? t('own.saved') : t('own.removed'));
    viewUsers();
  };
  $('#uAdd', root).onclick = async () => {
    const name = $('#uName', root).value.trim();
    const role = $('#uRole', root).value;
    const pin = $('#uPin', root).value.trim();
    if (!name) { $('#uOut', root).textContent = 'اكتب الاسم'; return; }
    if (pin && pin.length < 4) { $('#uOut', root).textContent = 'البين لازم ٤ أرقام على الأقل'; return; }
    if (usersOf(state.settings).some((u) => u.name === name)) { $('#uOut', root).textContent = 'فيه مستخدم بنفس الاسم'; return; }
    addUser(state.settings, await userRecord({ name, role, pin }));
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast('المستخدم اتضاف');
    viewUsers();
  };
}
// ===== شهريات الصنايعية =====
function viewPayroll() {
  const months = monthsWithWork(state.wages, state.attendance);
  const month = (state.payrollMonth && /^\d{4}-\d{2}$/.test(state.payrollMonth))
    ? state.payrollMonth
    : (months[0] || todayISO().slice(0, 7));
  state.payrollMonth = month;
  const p = monthPayroll(state.workers, state.wages, state.attendance, state.settings, month);
  setHeader('شهريات الصنايعية', '#/shop');
  view().innerHTML = `
    <div class="card">
      <div class="field"><label>الشهر</label>${monthField('pmMonth', month, { target: '#pmMonth' })}<input type="hidden" id="pmMonth" value="${esc(month)}"></div>
      <div class="sum"><span>عدد الصنايعية</span><span>${esc(p.totals.workers)}</span></div>
      <div class="sum"><span>مستحق الشهر</span><b>${egp(p.totals.dueTotal)}</b></div>
      <div class="sum"><span>منهم حضور لسه ما اترحّلش</span><span>${egp(p.totals.attendanceUnposted)}</span></div>
      ${p.totals.stale ? `<p class="note" style="color:#b45309">${esc(t('pay.staleNote'))}</p>` : ''}
      <div class="sum"><span>سلف</span><span>${egp(p.totals.advances)}</span></div>
      <div class="sum"><span>مدفوع</span><span>${egp(p.totals.paid)}</span></div>
      <div class="sum" style="font-size:18px;font-weight:700"><span>صافي الشهر</span>
        <span style="color:${p.totals.net > 0 ? 'var(--accent)' : 'var(--ok)'}">${egp(p.totals.net)}</span></div>
    </div>
    <div class="list">
      ${p.rows.length ? p.rows.map((r) => `<div class="item" data-row="${esc(r.workerId)}">
        <div class="grow">
          <div class="name">${esc(r.name)}</div>
          <div class="sub">${esc(r.wageTypeName)} · أيام ${esc(r.days.present)}${r.days.half ? ` + نص ${esc(r.days.half)}` : ''}${r.days.overtime ? ` · إضافي ${esc(r.overtimeHours)} س` : ''}${r.days.absent ? ` · غياب ${esc(r.days.absent)}` : ''}</div>
          <div class="sub">مستحق ${egp(r.dueTotal)} · سلف ${egp(r.advances)} · مدفوع ${egp(r.paid)}</div>
          ${r.note ? `<div class="sub muted">${esc(r.note)}</div>` : ''}
          ${r.warnings && r.warnings.length ? `<div class="sub" style="color:var(--danger,#c00)">${esc(r.warnings[0])}</div>` : ''}
        </div>
        <div style="text-align:left">
          <div class="amt" style="color:${r.net > 0 ? 'var(--accent)' : 'var(--ok)'}">${egp(r.net)}</div>
          <button class="btn" data-pay="${esc(r.workerId)}" style="margin-top:6px">دفعة</button>
        </div>
      </div>`).join('') : '<div class="empty">مفيش صنايعية لسه. ضيفهم من «الصنايعية».</div>'}
    </div>
    <p class="note" style="margin:8px 4px">مستحق الشهر = حضور الشهر (لليومية) + حركات الاستحقاق المرتبطة بأوامر الشغل. السلف والدفعات بتتخصم. الحضور اللي اترحّل لحركة استحقاق مايتحسبش مرتين. رصيد كل صنايعي من أول الشغل بيظهر في كشف حسابه.</p>
    <button class="btn block" id="pmPrint">طباعة كشف الشهر</button>
    <div style="height:12px"></div>`;
  const root = view();
  $('#pmMonth', root).onchange = (e) => { state.payrollMonth = e.target.value; viewPayroll(); };
  root.querySelectorAll('[data-pay]').forEach((b) => {
    b.onclick = async () => {
      const w = state.workers.find((x) => x.id === b.dataset.pay);
      if (!w) return;
      amountSheet({
        title: `دفعة — ${w.name}`,
        amountLabel: 'مبلغ الدفعة (ج)',
        note: 'من شاشة الشهريات',
        onSave: async ({ amount, date, note }) => {
          const entry = { id: uid('wg'), workerId: w.id, workerName: w.name, date, kind: 'payment', amount, note, workshopId: wid() };
          await db.put('wages', entry);
          state.wages.push(entry);
          toast('اتسجلت الدفعة');
          viewPayroll();
        }
      });
    };
  });
  $('#pmPrint', root).onclick = () => window.print();
}
// ===== المتاح والمحجوز والناقص لكل أمر =====
function viewReservations() {
  setHeader('المتاح والمحجوز', '#/stock');
  const S = state.settings;
  const open = (state.orders || []).filter((o) => o.status !== 'done');
  const res = allocateReservations(open, {
    reportOf: (o) => {
      try { return materialsOf(o).report; } catch (e) { return null; }
    },
    deliveries: state.deliveries || [], issues: state.issues || [], offcuts: state.offcuts || [],
    adjustments: state.adjustments || [], returns: state.returns || [],
    kerfMm: (S.bar || {}).kerfMm || 4, endTrimMm: (S.bar || {}).endTrimMm || 10
  });
  const tot = res.totals;
  view().innerHTML = `
    <div class="card">
      <h2>توزيع المخزون على الأوامر</h2>
      <p class="muted">الأوامر بالترتيب: الأقدم بيحجز الأول من المخزون والبواكي، واللي بعده ياخد اللي فضل. عشان كده رقم «المتاح» هنا هو اللي فعلًا متاح للأمر ده، مش رصيد المخزن كله.</p>
      <div class="sum"><span>أوامر مفتوحة</span><b>${esc(tot.orders)}</b></div>
      <div class="sum"><span>أوامر جاهزة بالكامل</span><span>${esc(tot.ready)}</span></div>
      <div class="sum"><span>أوامر جزئية</span><span>${esc(tot.partial)}</span></div>
      <div class="sum"><span>أوامر واقفة (مفيش حاجة متاحة)</span><span>${esc(tot.blocked)}</span></div>
      <div class="sum"><span>مطلوب</span><span>${esc(tot.need)} عود</span></div>
      <div class="sum"><span>محجوز</span><span>${esc(tot.reserved)} عود</span></div>
      <div class="sum" style="font-weight:700"><span>ناقص</span><span style="color:${tot.short > 0 ? 'var(--accent)' : 'var(--ok)'}">${esc(tot.short)} عود</span></div>
      ${res.closed ? `<p class="muted" style="font-size:12px">${esc(res.closed)} أمر اتصرف له مخزون خلاص واتقفل من التوزيع.</p>` : ''}
    </div>
    <div class="list">
      ${res.rows.length ? res.rows.map((r) => `<div class="item">
        <div class="grow">
          <div class="name">${esc(r.label)}${r.customer ? ' · ' + esc(r.customer) : ''}</div>
          <div class="sub">${esc(r.date || '')} · مطلوب ${esc(r.need)} · محجوز ${esc(r.reserved)} · ${r.short > 0 ? `ناقص ${esc(r.short)}` : 'جاهز'}${r.offcutsUsed ? ` · ${esc(r.offcutsUsed)} باقة` : ''}</div>
          ${r.groups.map((g) => `<div class="sub" style="font-size:12px">${esc((S.profileSystems[g.profileSystem] || {}).name || g.profileSystem)} · ${esc(g.roleName || g.role)}${g.color ? ' · ' + esc(g.color) : ''} — متاح ${esc(g.available)} · محجوز ${esc(g.reserved)}${g.short ? ` · ناقص ${esc(g.short)}` : ''}</div>`).join('')}
        </div>
        <a class="btn" href="#/order/${esc(r.orderId)}/buy">الشراء</a>
      </div>`).join('') : '<div class="empty">مفيش أوامر مفتوحة.</div>'}
    </div>
    <div style="height:12px"></div>`;
}
// ===== طلبيات المشتريات =====
function viewRequests() {
  setHeader('طلبيات المشتريات', '#/stock');
  const sum = poSummary(state.purchaseRequests || [], state.deliveries || []);
  view().innerHTML = `
    <div class="card">
      <h2>الطلبيات</h2>
      <p class="muted">الطلبية مستند للمورد. لما البضاعة توصل بتسجّل استلام، والاستلام بيعمل توريد بيدخل المخزون — الرصيد مايتكتبش بإيد.</p>
      <div class="sum"><span>مفتوحة (لسه فيها متبقي)</span><b>${esc(sum.open)}</b></div>
      <div class="sum"><span>مطلوب</span><span>${esc(sum.totals.ordered)} عود</span></div>
      <div class="sum"><span>مستلم</span><span>${esc(sum.totals.received)} عود</span></div>
      <div class="sum"><span>متبقي</span><span>${esc(sum.totals.remaining)} عود</span></div>
      <a class="btn primary block" href="#/request/new" style="margin-top:10px">+ طلبية جديدة</a>
    </div>
    <div class="list">
      ${sum.rows.length ? sum.rows.map(({ po, statusName, ordered, received, remaining, amount }) => `<a class="item" href="#/request/${esc(po.id)}">
        <div class="grow"><div class="name">${esc((state.suppliers || []).find((s) => s.id === po.supplierId) ? state.suppliers.find((s) => s.id === po.supplierId).name : 'من غير مورد')}</div>
          <div class="sub">${esc(arDate(po.date))} · ${esc(statusName)} · ${esc(received)}/${esc(ordered)} عود${remaining ? ` · متبقي ${esc(remaining)}` : ''}${amount ? ' · ' + egp(amount) : ''}</div></div>
        <div class="amt">›</div></a>`).join('') : '<div class="empty">مفيش طلبيات لسه.</div>'}
    </div>
    <div style="height:12px"></div>`;
}

function viewRequestNew() {
  setHeader('طلبية جديدة', '#/requests');
  const S = state.settings;
  const psList = Object.entries(S.profileSystems || {});
  const roles = [['frame', 'حلق'], ['sash', 'درفة'], ['interlock', 'تشابك'], ['kick', 'كعب'], ['screen', 'حماية']];
  const draft = state.poDraft || (state.poDraft = { supplierId: '', date: todayISO(), lines: [], note: '' });
  const rows = draft.lines.map((l, i) => `<div class="sum" data-line="${i}">
    <span>${esc((S.profileSystems[l.profileSystem] || {}).name || l.profileSystem)} · ${esc((roles.find((r) => r[0] === l.role) || [0, l.role])[1])}${l.color ? ' · ' + esc(l.color) : ''}</span>
    <span>${esc(l.bars)} عود${l.pricePerBar ? ' · ' + egp(l.pricePerBar) : ' · السعر مش متسجل'} <button class="btn" data-del="${i}" style="margin-inline-start:6px">حذف</button></span>
  </div>`).join('');
  view().innerHTML = `
    <div class="card">
      <div class="row">
        <div style="flex:1"><label>المورد</label><select id="poSup">
          <option value="">— من غير مورد —</option>
          ${(state.suppliers || []).map((s) => `<option value="${esc(s.id)}" ${draft.supplierId === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
        </select></div>
        <div style="width:140px"><label>التاريخ</label>${dmyField('poDate', esc(draft.date), { target: '#poDate' })}<input id="poDate" type="hidden" value="${esc(draft.date)}"></div>
      </div>
      <div class="field"><label>ملاحظة</label><input id="poNote" value="${esc(draft.note)}" placeholder="مثال: تسليم يوم الأحد"></div>
    </div>
    <div class="card">
      <h2>بند جديد</h2>
      <div class="row">
        <div style="flex:1.3"><label>القطاع</label><select id="poPs">${psList.map(([k, d]) => `<option value="${esc(k)}">${esc(d.name || k)}</option>`).join('')}</select></div>
        <div style="flex:1"><label>الجزء</label><select id="poRole">${roles.map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join('')}</select></div>
      </div>
      <div class="row">
        <div style="flex:1"><label>اللون</label><input id="poColor" placeholder="أبيض"></div>
        <div style="width:90px"><label>عدد الأعواد</label><input id="poBars" type="text" inputmode="decimal" inputmode="numeric" value="1"></div>
        <div style="width:110px"><label>سعر العود</label><input id="poPrice" type="text" inputmode="decimal"></div>
      </div>
      <button class="btn block" id="poAdd" style="margin-top:8px">+ أضف للطلبية</button>
    </div>
    <div class="card">
      <h2>بنود الطلبية (${draft.lines.length})</h2>
      ${rows || '<p class="muted">لسه مفيش بنود.</p>'}
    </div>
    <button class="btn primary block" id="poSave" ${draft.lines.length ? '' : 'disabled'}>حفظ الطلبية</button>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#poAdd').onclick = () => {
    const bars = num(root.querySelector('#poBars').value);
    if (!(bars > 0)) { toast('عدد الأعواد لازم يكون أكبر من صفر'); return; }
    const price = root.querySelector('#poPrice').value;
    draft.lines = [...draft.lines, {
      profileSystem: root.querySelector('#poPs').value,
      role: root.querySelector('#poRole').value,
      color: root.querySelector('#poColor').value.trim(),
      bars, barLengthMm: 6000, pricePerBar: price === '' ? null : Number(price)
    }];
    viewRequestNew();
  };
  root.querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = () => { draft.lines = draft.lines.filter((_, i) => i !== Number(b.dataset.del)); viewRequestNew(); };
  });
  const save = root.querySelector('#poSave');
  if (save) save.onclick = async () => {
    const po = purchaseRequest({
      supplierId: root.querySelector('#poSup').value || null,
      date: root.querySelector('#poDate').value || todayISO(),
      note: root.querySelector('#poNote').value,
      lines: draft.lines
    });
    po.workshopId = wid();
    await db.put('purchaseRequests', po);
    state.purchaseRequests = [...(state.purchaseRequests || []), po];
    state.poDraft = null;
    toast('الطلبية اتحفظت');
    location.hash = `#/request/${po.id}`;
  };
}

// اسم بند الطلبية: الزجاج والإكسسوار ليهم label، والقطاع بيتكتب بالقطاع والجزء واللون
function poLineName(l) {
  if (l && l.label) return l.label;
  const ps = (state.settings.profileSystems || {})[l && l.profileSystem] || {};
  return [ps.name || (l && l.profileSystem) || '', roleAr(l && l.role), (l && l.color) || ''].filter(Boolean).join(' · ');
}

function viewRequest(id) {
  const po = (state.purchaseRequests || []).find((p) => p.id === id);
  if (!po) { toast('الطلبية مش موجودة'); location.hash = '#/requests'; return; }
  const prog = poProgress(po, state.deliveries || []);
  const sup = (state.suppliers || []).find((s) => s.id === po.supplierId);
  setHeader('طلبية', '#/requests');
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>المورد</span><span>${esc(sup ? sup.name : 'من غير مورد')}</span></div>
      <div class="sum"><span>التاريخ</span><span>${esc(arDate(po.date))}</span></div>
      <div class="sum"><span>الحالة</span><b>${esc(prog.statusName)}</b></div>
      <div class="sum"><span>مستلم من مطلوب</span><span>${esc(prog.received)} من ${esc(prog.ordered)} وحدة</span></div>
      ${prog.amount ? `<div class="sum"><span>المبلغ</span><span>${egp(prog.amount)}</span></div>` : '<div class="sum"><span>المبلغ</span><span>السعر مش متسجل</span></div>'}
      ${po.note ? `<p class="muted">${esc(po.note)}</p>` : ''}
      ${po.status === 'draft' ? '<button class="btn block" id="poSend" style="margin-top:8px">علّمها مرسلة للمورد</button>' : ''}
    </div>
    <div class="card">
      <h2>البنود</h2>
      ${prog.lines.map((l) => `<div class="sum"><span>${esc(poLineName(l))}</span>
        <span>${esc(l.received)}/${esc(l.bars)}${l.remaining ? ` · متبقي ${esc(l.remaining)}` : ' · كامل'}</span></div>`).join('')}
    </div>
    ${prog.remaining > 0 ? `<div class="card">
      <h2>استلام وارد</h2>
      <p class="muted">اكتب اللي وصل فعلًا. كل استلام بيعمل مستند توريد بيدخل المخزون بنفس القطاع واللون.</p>
      <form id="rcv">
        ${prog.lines.filter((l) => l.remaining > 0).map((l, i) => `<div class="row" style="margin-bottom:8px;align-items:flex-end">
          <div style="flex:2"><label>${esc(poLineName(l))}</label>
            <div class="muted" style="font-size:12px">متبقي ${esc(l.remaining)}</div></div>
          <div style="width:80px"><label>وصل</label><input data-bars="${i}" type="text" inputmode="decimal" inputmode="numeric" value=""></div>
          <div style="width:90px"><label>كجم</label><input data-kg="${i}" type="text" inputmode="decimal" placeholder="—"></div>
        </div>`).join('')}
        <button class="btn primary block" type="submit">سجّل الاستلام</button>
      </form>
    </div>` : ''}
    <button class="btn block" id="poPrint">طباعة الطلبية</button>
    <div style="height:12px"></div>`;
  const root = view();
  const send = root.querySelector('#poSend');
  if (send) send.onclick = async () => {
    po.status = 'sent';
    await db.put('purchaseRequests', po);
    toast('اتعلّمت مرسلة');
    viewRequest(id);
  };
  const rcv = root.querySelector('#rcv');
  if (rcv) rcv.addEventListener('submit', async (e) => {
    e.preventDefault();
    const open = prog.lines.filter((l) => l.remaining > 0);
    const arrived = open.map((l, i) => ({
      ...l,
      bars: num(root.querySelector(`[data-bars="${i}"]`).value) || 0,
      totalKg: root.querySelector(`[data-kg="${i}"]`).value === '' ? null : num(root.querySelector(`[data-kg="${i}"]`).value)
    })).filter((l) => l.bars > 0);
    if (!arrived.length) { toast('مفيش كميات اتكتبت'); return; }
    const made = receiveInto(po, arrived, { deliveries: state.deliveries || [], date: todayISO() });
    for (const d of made) { d.workshopId = wid(); await db.put('deliveries', d); }
    state.deliveries = [...(state.deliveries || []), ...made];
    const after = poProgress(po, state.deliveries);
    po.status = after.remaining > 0 ? 'partial' : 'received';
    await db.put('purchaseRequests', po);
    toast(`اتسجل توريد ${made.reduce((a, d) => a + d.bars, 0)} عود`);
    viewRequest(id);
  });
  root.querySelector('#poPrint').onclick = () => window.print();
}
// ===== الألوان: سعر ومخزون لكل لون =====

// ===== كتالوج الزجاج: أنواع وسماكات السوق، والسعر من الورشة =====
function viewGlassCatalogue() {
  setHeader('كتالوج الزجاج', '#/settings');
  const uses = (keys) => keys.map((k) => (GLASS_USES.find((u) => u.key === k) || {}).label || k).join(' · ');
  view().innerHTML = `
    <div class="card">
      <h2>${t('gc.title')}</h2>
      <p class="muted" style="font-size:12.5px">${esc(GLASS_NOTE)}</p>
      ${GLASS_CATALOGUE.map((g) => `<div class="row" style="align-items:flex-start;gap:8px;padding:10px 0;border-bottom:1px solid var(--line)">
        <div style="flex:1">
          <b>${esc(g.name)}</b>
          <div class="muted" style="font-size:12px">${g.thicknesses.map((x) => arDigits(x)).join(' · ')} مم · ${esc(uses(g.uses))}</div>
          <div class="muted" style="font-size:11.5px">${esc(g.note)}</div>
        </div>
        <button class="btn" type="button" data-glass-add="${esc(g.key)}">${t('gc.add')}</button>
      </div>`).join('')}
      <button class="btn primary block" id="gcAddAll" style="margin-top:10px">${t('gc.addAll')}</button>
      <p class="muted" style="font-size:11px;margin-top:10px">${esc(t('colour.checked', { date: GLASS_CHECKED, note: '' }))}</p>
    </div>
    <div style="height:12px"></div>`;
  const add = async (keys) => {
    const next = { ...(state.settings || {}) };
    next.glass = { ...(next.glass || {}) };
    let n = 0;
    for (const seed of glassSeeds()) {
      if (keys && !keys.includes(seed.family)) continue;
      if (next.glass[seed.key]) continue;
      // الصنف اللي ليه مقابل موجود باسم تاني (سيكوريت ٨ مم = زجاج سيكوريت ٨) مايتضافش تاني بسعر صفر
      if (glassSeedExists(seed, next.glass)) continue;
      next.glass[seed.key] = { name: seed.name, thicknessMm: seed.thicknessMm, pricePerM2: 0 };
      n += 1;
    }
    state.settings = next;
    try { await db.saveSettings(next); } catch (e) { void e; }
    toast(t('gc.added', { n: arDigits(n) }));
    route();
  };
  view().querySelectorAll('[data-glass-add]').forEach((b) => { b.onclick = () => add([b.dataset.glassAdd]); });
  const all = view().querySelector('#gcAddAll'); if (all) all.onclick = () => add(null);
}

// ===== كتالوج الإكسسوارات: طبقة تحت، وقايمة الورشة فوقها =====
function viewAccessoryCatalogue() {
  setHeader('كتالوج الإكسسوارات', '#/settings');
  const own = (state.settings.accessoryCatalog || []).map((a) => a.name);
  view().innerHTML = `
    <div class="card">
      <h2>${t('ac.title')}</h2>
      <p class="muted" style="font-size:12.5px">${esc(ACC_NOTE)}</p>
      ${ACC_CATEGORIES.map((c) => {
        const items = ACCESSORY_CATALOGUE.filter((a) => a.category === c.key);
        if (!items.length) return '';
        return `<h3 style="font-size:14px;margin:12px 0 4px">${esc(c.label)}</h3>
          ${items.map((a) => `<div class="row" style="align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)">
            <div style="flex:1"><b>${esc(a.name)}</b><span class="muted" style="font-size:12px"> · ${esc(a.unit)}${a.code ? ' · ' + esc(a.code) : ''}${own.includes(a.name) ? ' · ' + esc(t('ac.already')) : ''}</span></div>
            <button class="btn" type="button" data-acc-add="${esc(a.key)}">${t('gc.add')}</button>
          </div>`).join('')}`;
      }).join('')}
      <button class="btn primary block" id="acAddAll" style="margin-top:10px">${t('gc.addAll')}</button>
      <p class="muted" style="font-size:11px;margin-top:10px">${esc(t('colour.checked', { date: ACC_CHECKED, note: '' }))}</p>
    </div>
    <div style="height:12px"></div>`;
  const add = async (keys) => {
    const next = { ...(state.settings || {}) };
    const list = Array.isArray(next.accessoryCatalog) ? next.accessoryCatalog.map((a) => ({ ...a })) : [];
    let n = 0;
    for (const seed of accCatalogueSeeds()) {
      if (keys && !keys.includes(seed.key)) continue;
      if (list.some((a) => a.name === seed.name)) continue;
      list.push({ ...newCatalogItem(seed), bundled: true });
      n += 1;
    }
    next.accessoryCatalog = list;
    state.settings = next;
    try { await db.saveSettings(next); } catch (e) { void e; }
    toast(t('gc.added', { n: arDigits(n) }));
    route();
  };
  view().querySelectorAll('[data-acc-add]').forEach((b) => { b.onclick = () => add([b.dataset.accAdd]); });
  const all = view().querySelector('#acAddAll'); if (all) all.onclick = () => add(null);
}

function viewColours() {
  setHeader('الألوان والتشطيبات', '#/stock');
  const S = state.settings;
  const bal = stockBalances(stockDocs());
  const m = colourMatrix(S, bal);
  const priced = m.rows.filter((r) => !r.missing).length;
  if (!priced) {
    // مفيش ولا سعر متر متسجل: بدل حيطة «مش متسجل» بنطلب السعر مرة واحدة لكل قطاع.
    const systems = Object.entries(S.profileSystems || {});
    view().innerHTML = `
    <div class="card">
      <a href="#/settings/glass-catalogue" class="row" style="justify-content:space-between;text-decoration:none;color:inherit;padding:10px 0;border-bottom:1px solid var(--line)"><b>${t('gc.title')}</b><span class="muted">›</span></a>
      <a href="#/settings/accessory-catalogue" class="row" style="justify-content:space-between;text-decoration:none;color:inherit;padding:10px 0"><b>${t('ac.title')}</b><span class="muted">›</span></a>
    </div>
    <div style="height:12px"></div>
      <div class="card">
        <h2>ابدأ بأسعارك</h2>
        <p class="muted">مفيش سعر متر متسجل لسه. اكتب سعر المتر لكل قطاع مرة واحدة، وبعدها شاشة الألوان كلها بتحسب.</p>
        ${systems.map(([k, ps]) => `<div class="row" style="align-items:flex-end">
          <div style="flex:2"><label>${esc(ps.name || k)}</label><input type="text" inputmode="decimal" data-pm="${esc(k)}" value="${ps.pricePerM > 0 ? esc(ps.pricePerM) : ''}" placeholder="سعر المتر (ج)"></div>
        </div>`).join('')}
        <button class="btn primary block" id="pmSave" style="margin-top:10px">حفظ الأسعار</button>
        <p class="muted" style="font-size:12px">ده سعر القطاع نفسه؛ زيادة اللون بتتسجل بعد كده في شاشة الألوان.</p>
      </div>
      <div style="height:12px"></div>`;
    const root0 = view();
    root0.querySelector('#pmSave').onclick = async () => {
      const next = { ...(state.settings || {}) };
      next.profileSystems = { ...(next.profileSystems || {}) };
      let n = 0;
      root0.querySelectorAll('[data-pm]').forEach((inp) => {
        const k = inp.dataset.pm;
        const v = inp.value === '' ? 0 : num(inp.value);
        if (Number.isFinite(v) && v >= 0) {
          next.profileSystems[k] = { ...(next.profileSystems[k] || {}), pricePerM: v };
          if (v > 0) n += 1;
        }
      });
      state.settings = next;
      await saveWorkshop();
      await db.saveSettings(state.settings);
      toast(n ? `اتسجل سعر ${n} قطاع` : 'مفيش أسعار اتسجلت');
      viewColours();
    };
    return;
  }
  view().innerHTML = `
    <div class="card">
      <a href="#/settings/glass-catalogue" class="row" style="justify-content:space-between;text-decoration:none;color:inherit;padding:10px 0;border-bottom:1px solid var(--line)"><b>${t('gc.title')}</b><span class="muted">›</span></a>
      <a href="#/settings/accessory-catalogue" class="row" style="justify-content:space-between;text-decoration:none;color:inherit;padding:10px 0"><b>${t('ac.title')}</b><span class="muted">›</span></a>
    </div>
    <div style="height:12px"></div>
    <div class="card">
      <h2>سعر المتر لكل لون</h2>
      <p class="muted">سعر المتر للون = سعر القطاع + زيادة اللون. الزيادة رقم بيتسجل هنا (مش مثبت في البرنامج)، وتقدر تختلف من قطاع لقطاع. الرصيد جانب كل لون من توريداته هو.</p>
    </div>
    <div class="list">
      ${m.rows.map((r) => `<div class="item">
        <div class="grow"><div class="name">${esc(r.profileName)} · ${esc(r.colour)}</div>
          <div class="sub">${r.missing ? 'سعر القطاع مش متسجل' : `${egp(r.pricePerM2)}/م² (${r.base ? egp(r.base) : '—'} + ${egp(r.extraPerM2)})`} · ${r.hasStock ? `${esc(r.barsLeft)} عود` : 'مفيش رصيد'}</div>
          ${r.missing ? '' : `<div class="sub muted" style="font-size:12px">مصدر الزيادة: ${esc(r.source)}</div>`}
        </div>
        <div style="width:96px"><input type="text" inputmode="decimal" data-ex="${esc(r.profileSystem)}|${esc(r.colour)}" value="${esc(r.extraPerM2)}"></div>
      </div>`).join('')}
    </div>
    <div class="card">
      <h2>لون جديد</h2>
      <div class="row">
        <div style="flex:1"><label>اسم اللون</label><input id="colName" placeholder="مثال: رمادي مطفي"></div>
        <div style="width:110px"><label>زيادة المتر</label><input id="colExtra" type="text" inputmode="decimal" value=""></div>
      </div>
      <button class="btn primary block" id="colAdd" style="margin-top:8px">+ أضف اللون</button>
      <p class="muted" style="font-size:12px">الزيادة بتنطبق على كل القطاعات، وأي قطاع عايز رقم مختلف بتكتبه في خانته فوق.</p>
    </div>
    <button class="btn block" id="colSave">حفظ الزيادات</button>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#colAdd').onclick = async () => {
    const name = root.querySelector('#colName').value.trim();
    if (!name) { toast('اكتب اسم اللون'); return; }
    state.settings = setColourExtra(state.settings, name, num(root.querySelector('#colExtra').value) || 0);
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast('اللون اتضاف');
    viewColours();
  };
  root.querySelector('#colSave').onclick = async () => {
    let next = state.settings;
    root.querySelectorAll('[data-ex]').forEach((inp) => {
      const [ps, colour] = inp.dataset.ex.split('|');
      const val = inp.value === '' ? 0 : num(inp.value);
      const cur = colourExtra(next, ps, colour).extraPerM2;
      if (Number(cur) !== Number(val)) next = setColourExtra(next, colour, val, ps);
    });
    state.settings = next;
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast('الزيادات اتحفظت');
    viewColours();
  };
}
// ===== ورقة تعليمات لكل مرحلة =====
function viewStageGuide(orderId, stage) {
  const order = (state.orders || []).find((o) => o.id === orderId);
  if (!order) { toast('الأمر مش موجود'); location.hash = '#/orders'; return; }
  const key = STAGE_KEYS.includes(stage) ? stage : 'cut';
  setHeader(`ورقة تعليمات — ${STAGE_NAMES[key]}`, `#/order/${orderId}`);
  // أسماء الأنظمة بالعربي في الورقة (زي باقي المستندات)
  const guideUnits = (order.units || []).map((u) => ({ ...u, systemName: systemName(u.system) }));
  const guide = guideFor(key, { guides: (state.settings || {}).stageGuides || null, order, units: guideUnits });
  const doc = printDocument({
    kind: 'workorder',
    settings: state.settings,
    lang: state.docLang || getLang(),
    title: guide.title,
    meta: [
      { label: 'الأمر', value: guide.orderLabel },
      { label: 'العميل', value: guide.customer },
      { label: 'المرحلة', value: guide.stageName },
      { label: 'التاريخ', value: todayISO() }
    ],
    head: ['المرحلة', 'النوع', 'البند', 'تم', 'ملاحظة'],
    rows: guideRows(guide),
    note: `عدد الوحدات: ${guide.units.length}. الصنايعي بيوقّع بعد ما يخلص التأكيدات: ______________  ·  المسؤول: ______________`
  });
  view().innerHTML = `
    <div class="card">
      <h2>المرحلة</h2>
      <div class="row">
        ${STAGE_KEYS.map((k) => `<a class="btn" href="#/order/${esc(orderId)}/guide/${k}" style="flex:1;${k === key ? 'font-weight:700' : ''}"><span style="font-size:18px;font-weight:700;letter-spacing:0.4px">${esc(STAGE_NAMES[k])}</span></a>`).join('')}
      </div>
      <p class="muted" style="font-size:12px;margin-top:8px">الخطوات والقايمة قابلة للتعديل من إعدادات الورشة، والأرقام بتيجي من الأمر نفسه.</p>
    </div>
    ${guide.units.length ? `<div class="card">
      <h2>الوحدات في الورقة</h2>
      ${guide.units.map((u) => `<div class="sum"><span>وحدة ${esc(u.no)}${u.systemName ? ' · ' + esc(u.systemName) : ''}${u.color ? ' · ' + esc(u.color) : ''}</span><span>${esc(u.size)}${u.leaves ? ' · ' + esc(u.leaves) + ' درفة' : ''}</span></div>`).join('')}
    </div>` : ''}
    <div class="card">
      <h2>معاينة الورقة</h2>
      <div style="border:1px solid #ddd;border-radius:8px;padding:10px;background:#fff">${doc.html}</div>
    </div>
    <button class="btn primary block" id="doPrintGuide">اطبع الورقة</button>
    <div style="height:12px"></div>`;
  view().querySelector('#doPrintGuide').onclick = () => openPrintDoc(doc);
}

// ===== ملصقات الوحدات + قايمة القص المرقّمة =====
function viewOrderLabels(orderId) {
  const order = (state.orders || []).find((o) => o.id === orderId);
  if (!order) { toast('الأمر مش موجود'); location.hash = '#/orders'; return; }
  const S = state.settings;
  const labels = orderLabels(order, S);
  let cut = { rows: [], byBar: [], total: 0 };
  try {
    const rep = materialsOf(order).report;
    const cm = cutMap(rep, {
      kerfMm: (S.bar || {}).kerfMm, endTrimMm: (S.bar || {}).endTrimMm, minOffcutMm: (S.bar || {}).minOffcutMm
    });
    cut = numberedCutList(cm.bars, { trimMm: 0 });
  } catch (e) { void e; }
  setHeader('ملصقات وقايمة قص', `#/order/${orderId}`);
  view().innerHTML = `
    <div class="card">
      <h2>ملصقات الوحدات (${labels.length})</h2>
      <p class="muted">ملصق على كل وحدة: العميل، المقاس، اللون، القطاع، وباركود بيرجّع كود الوحدة.</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${labels.length ? labels.map((l) => {
          // تحت الباركود كود قصير مقروء، والقيمة الكاملة محفوظة جوه الباركود
          const shortCode = '#' + String(l.code || '').replace(/[^0-9A-Za-z]/g, '').slice(-5).toLowerCase();
          const bc = barcodeSvg(l.code, { narrow: 2, height: 44, label: shortCode });
          return `<div style="border:1px dashed #9bb;border-radius:8px;padding:8px;width:46%;min-width:150px;page-break-inside:avoid">
            <div style="font-weight:700;font-size:13px">${esc(l.customer || 'من غير عميل')}</div>
            <div style="font-size:12px">${esc(l.unitName)} ${l.wCm ? `· ${esc(l.wCm)}×${esc(l.hCm)} سم` : ''}</div>
            <div style="font-size:12px">${esc(l.colour || '')}${l.profileCode ? ' · ' + esc(l.profileCode) : ''}</div>
            <div style="font-size:11px" class="muted">${esc(l.orderLabel)} · ${esc(arDate(l.date))}</div>
            <div style="margin-top:4px">${bc.svg}</div>
          </div>`;
        }).join('') : '<p class="muted">الأمر ده مفيش فيه وحدات متسجلة.</p>'}
      </div>
    </div>
    <div class="card">
      <h2>قايمة القص المرقّمة (${cut.total} قطعة)</h2>
      <p class="muted">كل قطعة برقم متسلسل ورقم العود اللي بتتقص منه. الصنايعي بيمشي بالترتيب، ولو حصل غلط نعرف رقم القطعة.</p>
      ${cut.byBar.length ? cut.byBar.map((b) => `<div style="border-top:1px solid #e6eceb;padding:6px 0">
        <div class="sum"><span>عود ${esc(b.bar)} · ${esc(b.group)}</span><span>${b.rows.length} قطعة</span></div>
        ${b.rows.map((r) => `<div class="sum" style="font-size:13px"><span>#${esc(r.seq)} · قطعة ${esc(r.piece)}</span><span>${esc(r.lengthCm)} سم</span></div>`).join('')}
      </div>`).join('') : '<p class="muted">مفيش قطع محسوبة للأمر ده.</p>'}
    </div>
    <button class="btn primary block" id="lblPrint">طباعة الملصقات والقايمة</button>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#lblPrint').onclick = () => window.print();
}
// ===== أعمار الديون =====
function viewAging() {
  setHeader(t('ag.title'), '#/collections');
  const rep = agingOf();
  const openAll = (state.invoices || []).map((i) => invPaid(i));
  const open = openAll.filter((i) => Number(i.total) > Number(i.paid || 0));
  view().innerHTML = `
    <div class="card">
      <h2>${t('ag.h2')}</h2>
      <p class="muted">${t('ag.note')}</p>
      <div class="sum"><span>${esc(BUCKETS[0].name)}</span><b>${egp(rep.totals.d0)}</b></div>
      <div class="sum"><span>${esc(BUCKETS[1].name)}</span><b>${egp(rep.totals.d31)}</b></div>
      <div class="sum"><span>${esc(BUCKETS[2].name)}</span><b>${egp(rep.totals.d61)}</b></div>
      <div class="sum"><span>${esc(BUCKETS[3].name)}</span><b style="color:var(--accent)">${egp(rep.totals.d90)}</b></div>
      <div class="sum" style="font-weight:700"><span>${t('common.total')}</span><span>${egp(rep.totals.total)}</span></div>
    </div>
    <div class="list">
      ${rep.customers.length ? rep.customers.map((c) => `<div class="item">
        <div class="grow"><div class="name">${esc(c.customerName || t('ag.noName'))}</div>
          <div class="sub">${t('ag.line', { n: esc(c.invoices), d: esc(c.oldestDays) })}</div>
          <div class="sub" style="font-size:12px">${BUCKETS.map((b) => (c[b.key] ? `${esc(b.name)}: ${egp(c[b.key])}` : '')).filter(Boolean).join(' · ')}</div>
        </div>
        <div class="amt">${egp(c.total)}</div>
      </div>`).join('') : `<div class="empty">${t('ag.empty')}</div>`}
    </div>
    <div class="card">
      <h2>${t('ag.unlinkedTitle', { n: rep.unlinked.length })}</h2>
      <p class="muted">${t('ag.unlinkedNote')}</p>
      ${rep.unlinked.length ? rep.unlinked.map((p) => `<div style="border-top:1px solid #e6eceb;padding:8px 0">
        <div class="sum"><span>${esc(arDate(p.date))} · ${esc(p.method || '')}${p.note ? ' · ' + esc(p.note) : ''}</span><b>${egp(p.amount)}</b></div>
        <div class="row" style="margin-top:6px">
          <div style="flex:1"><select data-pay="${esc(p.id)}">
            <option value="">${t('ag.pickInvoice')}</option>
            ${open.map((i) => `<option value="${esc(i.id)}">${esc((i.customer && i.customer.name) || '')} · ${esc(arDate(i.date))} · باقي ${egp(Math.max(0, Number(i.total) - Number(i.paid || 0)))}</option>`).join('')}
          </select></div>
          <button class="btn" data-link="${esc(p.id)}">اربط</button>
        </div>
      </div>`).join('') : '<p class="muted">كل الدفعات مربوطة.</p>'}
    </div>
    <button class="btn block" id="agPrint">طباعة أعمار الديون</button>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelectorAll('[data-link]').forEach((b) => {
    b.onclick = async () => {
      const payId = b.dataset.link;
      const sel = root.querySelector(`[data-pay="${payId}"]`);
      const invId = sel && sel.value;
      if (!invId) { toast('اختار فاتورة الأول'); return; }
      const pay = (state.payments || []).find((p) => p.id === payId);
      const inv = (state.invoices || []).find((i) => i.id === invId);
      if (!pay || !inv) return;
      pay.invoiceId = inv.id;
      pay.customerId = pay.customerId || inv.customerId || null;
      await db.put('payments', pay);
      const pi = (state.payments || []).findIndex((p) => p.id === payId);
      if (pi >= 0) state.payments[pi] = pay; else state.payments = [...(state.payments || []), pay];
      // بعد الربط: «مدفوع» بتتحسب من المستندات، مش بجمع يدوي
      const nextInv = applyDocumentedPaid(inv, state.payments || [], state.returns || []);
      await db.put('invoices', nextInv);
      const ii = (state.invoices || []).findIndex((x) => x.id === inv.id);
      if (ii >= 0) state.invoices[ii] = nextInv;
      toast('الدفعة اتربطت بالفاتورة');
      viewAging();
    };
  });
  root.querySelector('#agPrint').onclick = () => window.print();
}
// ===== التسليم والتركيب =====
function viewInstalls() {
  setHeader('التسليم والتركيب', '#/shop');
  const orders = state.orders || [];
  const sum = stageSummary(orders);
  const sched = installSchedule(orders);
  const crews = (state.workers || []).map((w) => ({ id: w.id, name: w.name }));
  const load = crewLoad(orders, crews);
  const pending = pendingInstall(orders);
  view().innerHTML = `
    <div class="card">
      <h2>المراحل</h2>
      <p class="muted">كل أمر بيمشي: قيد التصنيع → جاهز → اتسلّم → اتركّب. الحالة على الأمر نفسه.</p>
      ${sum.rows.map((r) => `<div class="sum"><span>${esc(r.name)}</span><b>${esc(r.count)}</b></div>`).join('')}
    </div>
    <div class="card">
      <h2>جدول التركيب</h2>
      ${sched.days.length ? sched.days.map((d) => `<div style="border-top:1px solid #e6eceb;padding:8px 0">
        <div class="sum"><span><b>${esc(arDate(d.date))}</b></span><span>${d.rows.length} تركيب</span></div>
        ${d.rows.map((r) => `<div class="sum" style="font-size:13px"><span>${esc(r.label)}${r.customer ? ' · ' + esc(r.customer) : ''}</span>
          <span>${esc((crews.find((c) => c.id === r.crewId) || {}).name || 'من غير فريق')} · ${esc(stageName(r.stage))}</span></div>`).join('')}
      </div>`).join('') : '<p class="muted">مفيش تركيبات مجدولة.</p>'}
      ${load.unassigned ? `<p class="muted">${esc(load.unassigned)} تركيب مجدول من غير فريق.</p>` : ''}
      ${load.rows.filter((r) => r.overDays.length).map((r) => `<p class="muted" style="color:var(--accent)">${esc(r.crewName)}: ${esc(r.overDays.length)} يوم فوق الحد (${esc(load.perDayMax)} في اليوم).</p>`).join('')}
    </div>
    <div class="list">
      ${pending.length ? pending.map((o) => {
        const d = deliveryOf(o);
        return `<div class="item">
          <div class="grow"><div class="name">${esc(o.label || o.id)}${o.customer && o.customer.name ? ' · ' + esc(o.customer.name) : ''}</div>
            <div class="sub">${esc(stageName(d.stage))}${d.scheduledFor ? ` · مجدول ${esc(d.scheduledFor)}` : ''}${d.crewId ? ` · ${esc((crews.find((c) => c.id === d.crewId) || {}).name || '')}` : ''}</div>
            <div class="row" style="margin-top:6px">
              <div style="flex:1">${dmyField('dmyescoid13', esc(d.scheduledFor || ''), { target: '#dmyescoid13' })}<input id="dmyescoid13" type="hidden" data-date="${esc(o.id)}" value="${esc(d.scheduledFor || '')}"></div>
              <div style="flex:1"><select data-crew="${esc(o.id)}">
                <option value="">فريق</option>
                ${crews.map((c) => `<option value="${esc(c.id)}" ${d.crewId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
              </select></div>
              <button class="btn" data-sched="${esc(o.id)}">جدول</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${STAGES.filter((s) => stageIndex(s.key) > stageIndex(d.stage)).map((s) => `<button class="btn" data-stage="${esc(o.id)}|${esc(s.key)}">${esc(s.name)}</button>`).join('')}
          </div>
        </div>`;
      }).join('') : '<div class="empty">مفيش أوامر معلّقة.</div>'}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  const saveOrder = async (next) => { await db.put('orders', next); state.orders = state.orders.map((x) => (x.id === next.id ? next : x)); };
  root.querySelectorAll('[data-stage]').forEach((b) => {
    b.onclick = async () => {
      const [id, stage] = b.dataset.stage.split('|');
      const o = state.orders.find((x) => x.id === id);
      if (!o) return;
      const crewSel = root.querySelector(`[data-crew="${id}"]`);
      const next = setStage(o, stage, { date: todayISO(), crewId: crewSel ? crewSel.value || null : undefined });
      await saveOrder(next);
      toast(`الأمر بقى: ${stageName(stage)}`);
      viewInstalls();
    };
  });
  root.querySelectorAll('[data-sched]').forEach((b) => {
    b.onclick = async () => {
      const id = b.dataset.sched;
      const o = state.orders.find((x) => x.id === id);
      const date = root.querySelector(`[data-date="${id}"]`).value;
      const crewId = root.querySelector(`[data-crew="${id}"]`).value;
      if (!date) { toast('اختار يوم التركيب'); return; }
      await saveOrder(scheduleInstall(o, { date, crewId }));
      toast('اتجدول');
      viewInstalls();
    };
  });
}
// ===== الدهان =====
function viewPainting() {
  setHeader('الدهان', '#/shop');
  const batches = state.paintings || [];
  const rets = state.paintingReturns || [];
  const sum = paintingSummary(batches, rets);
  const S = state.settings;
  const roles = [['frame', 'حلق'], ['sash', 'درفة'], ['interlock', 'تشابك'], ['kick', 'كعب']];
  const draft = state.paintDraft || (state.paintDraft = { supplierId: '', date: todayISO(), dueDate: '', pricePerBar: '', lines: [] });
  view().innerHTML = `
    <div class="card">
      <h2>الدهان</h2>
      <p class="muted">كل دفعة بتطلع فيها أعواد للدهان، ولما ترجع بتسجّل المقبول والمرفوض. التكلفة على المقبول بس، والعود المرفوض مايرجعش مخزون.</p>
      <div class="sum"><span>دفعات مفتوحة</span><b>${esc(sum.open)}</b></div>
      <div class="sum"><span>مرسل</span><span>${esc(sum.totals.sent)} عود</span></div>
      <div class="sum"><span>رجع مقبول</span><span>${esc(sum.totals.accepted)} عود</span></div>
      <div class="sum"><span>مرفوض</span><span>${esc(sum.totals.rejected)} عود</span></div>
      <div class="sum"><span>تكلفة الدهان</span><b>${sum.totals.cost == null ? 'مش معروفة' : egp(sum.totals.cost)}</b></div>
      ${sum.totals.missingCost ? `<p class="muted" style="font-size:12px">${arDigits(sum.totals.missingCost)} دفعة من غير سعر مسجّل — الإجمالي مش معروف (المعروف ${egp(sum.totals.knownCost)}).</p>` : ''}

    </div>
    <div class="list">
      ${sum.rows.length ? sum.rows.map((r) => `<div class="item">
        <div class="grow"><div class="name">${esc((state.suppliers || []).find((s) => s.id === r.batch.supplierId) ? state.suppliers.find((s) => s.id === r.batch.supplierId).name : 'من غير مورد')}</div>
          <div class="sub">${esc(r.batch.date)}${r.dueDate ? ' · وعد ' + esc(arDate(r.dueDate)) : ''} · ${esc(r.statusName)}</div>
          <div class="sub" style="font-size:12px">مرسل ${esc(r.sent)} · رجع ${esc(r.accepted)} · مرفوض ${esc(r.rejected)} · عند الدهان ${esc(r.pending)}${r.cost != null ? ' · ' + egp(r.cost) : ' · السعر مش متسجل'}</div>
          ${r.pending > 0 ? `<form data-ret="${esc(r.batch.id)}" style="margin-top:6px">
            ${r.lines.filter((l) => l.pending > 0).map((l, i) => `<div class="row" style="margin-bottom:4px">
              <div style="flex:2"><span class="muted" style="font-size:12px">${esc((S.profileSystems[l.profileSystem] || {}).name || l.profileSystem)} · ${esc(roleAr(l.role))} · ${esc(l.color || '')} (${esc(l.pending)})</span></div>
              <div style="width:70px"><input data-acc="${i}" type="text" inputmode="decimal" inputmode="numeric" placeholder="مقبول"></div>
              <div style="width:70px"><input data-rej="${i}" type="text" inputmode="decimal" inputmode="numeric" placeholder="مرفوض"></div>
            </div>`).join('')}
            <button class="btn block" type="submit">سجّل الرجوع</button>
          </form>` : ''}
        </div>
      </div>`).join('') : '<div class="empty">مفيش دفعات دهان.</div>'}
    </div>
    <div class="card">
      <h2>دفعة جديدة</h2>
      <div class="row">
        <div style="flex:1"><label>ورشة/مورد الدهان</label><select id="pnSup">
          <option value="">— من غير —</option>
          ${(state.suppliers || []).map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}
        </select></div>
        <div style="width:130px"><label>التاريخ</label>${dmyField('pnDate', esc(draft.date), { target: '#pnDate' })}<input id="pnDate" type="hidden" value="${esc(draft.date)}"></div>
        <div style="width:130px"><label>وعد الرجوع</label>${dmyField('pnDue', esc(draft.dueDate || ''), { target: '#pnDue' })}<input id="pnDue" type="hidden" value="${esc(draft.dueDate || '')}"></div>
      </div>
      <div class="field"><label>سعر العود (ج)</label><input id="pnPrice" type="text" inputmode="decimal"></div>
      <div class="row">
        <div style="flex:1.3"><label>القطاع</label><select id="pnPs">${Object.entries(S.profileSystems || {}).map(([k, d]) => `<option value="${esc(k)}">${esc(d.name || k)}</option>`).join('')}</select></div>
        <div style="flex:1"><label>الجزء</label><select id="pnRole">${roles.map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join('')}</select></div>
      </div>
      <div class="row">
        <div style="flex:1"><label>اللون</label><input id="pnColor" value="أبيض"></div>
        <div style="width:90px"><label>عدد الأعواد</label><input id="pnBars" type="text" inputmode="decimal" inputmode="numeric" value="1"></div>
      </div>
      <button class="btn block" id="pnAddLine" style="margin-top:8px">+ أضف بند</button>
      ${draft.lines.length ? `<div style="margin-top:8px">${draft.lines.map((l) => `<div class="sum"><span>${esc((S.profileSystems[l.profileSystem] || {}).name || l.profileSystem)} · ${esc(roleAr(l.role))} · ${esc(l.color || '')}</span><span>${esc(l.bars)} عود</span></div>`).join('')}</div>` : ''}
      <button class="btn primary block" id="pnSave" style="margin-top:8px" ${draft.lines.length ? '' : 'disabled'}>حفظ الدفعة</button>
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#pnAddLine').onclick = () => {
    const bars = num(root.querySelector('#pnBars').value);
    if (!(bars > 0)) { toast('عدد الأعواد لازم أكبر من صفر'); return; }
    draft.lines = [...draft.lines, {
      profileSystem: root.querySelector('#pnPs').value, role: root.querySelector('#pnRole').value,
      color: root.querySelector('#pnColor').value.trim(), bars, barLengthMm: 6000
    }];
    draft.date = root.querySelector('#pnDate').value || draft.date;
    draft.dueDate = root.querySelector('#pnDue').value;
    draft.pricePerBar = root.querySelector('#pnPrice').value;
    viewPainting();
  };
  const save = root.querySelector('#pnSave');
  if (save) save.onclick = async () => {
    const b = paintingBatch({
      supplierId: root.querySelector('#pnSup').value || null,
      date: root.querySelector('#pnDate').value || todayISO(),
      dueDate: root.querySelector('#pnDue').value || null,
      pricePerBar: root.querySelector('#pnPrice').value,
      lines: draft.lines
    });
    b.workshopId = wid();
    await db.put('paintings', b);
    state.paintings = [...(state.paintings || []), b];
    // بند ٥٣: المرسل للدهان بيطلع من المخزون بمستند صرف — كان بيحفظ الدفعة بس والمخزون ما بيتحركش
    await savePaintingIssue(b);
    state.paintDraft = null;
    toast('الدفعة اتحفظت وخرجت من المخزون');
    viewPainting();
  };
  root.querySelectorAll('[data-ret]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const batchId = form.dataset.ret;
      const batch = state.paintings.find((x) => x.id === batchId);
      const prog = batchProgress(batch, state.paintingReturns || []);
      const open = prog.lines.filter((l) => l.pending > 0);
      const lines = open.map((l, i) => ({
        profileSystem: l.profileSystem, role: l.role, color: l.color, barLengthMm: l.barLengthMm,
        accepted: num(form.querySelector(`[data-acc="${i}"]`).value) || 0,
        rejected: num(form.querySelector(`[data-rej="${i}"]`).value) || 0
      })).filter((l) => l.accepted > 0 || l.rejected > 0);
      if (!lines.length) { toast('مفيش كميات اتكتبت'); return; }
      const r = paintingReturn({ batchId, date: todayISO(), lines });
      r.workshopId = wid();
      await db.put('paintingReturns', r);
      state.paintingReturns = [...(state.paintingReturns || []), r];
      // بند ٥٣: المرفوض بيرجع المخزون بمستند توريد (والمقبول بيفضل خارج)
      await savePaintingReturnDocs(batch, r);
      toast('الرجوع اتسجل — المرفوض رجع المخزون');
      viewPainting();
    });
  });
}

/** أمر من رقمه — أو عرض سعر لتصميم لسه ما بقاش أمر (نفس القالب ونفس الطباعة). */
function orderForDoc(id) {
  const found = (state.orders || []).find((o) => o.id === id);
  if (found) return found;
  if (typeof id === 'string' && id.startsWith('design:')) {
    const d = (state.designs || []).find((x) => x.id === id.slice('design:'.length));
    // عرض سعر التصميم بيطلع بالبديل المعتمد لو فيه بدائل — رقم واحد مش اتنين
    if (d) return designAsOrder(approvedAlternative(state.designs || [], d) || d, state.settings || {});
  }
  return null;
}

/** عرض السعر: نسخ وموافقة ===== */
/**
 * بند ٥٣ — مستندات المخزون من الدفعة:
 * الصرف للمرسل، وتوريد للمرفوض لما يرجع. المقبول بيفضل خارج المخزون (راح على الشغل).
 * الهالك بيتحسب من paintingScrap() — مش مستند مخزون، عشان الكمية رجعت فوق بالفعل.
 */
async function savePaintingIssue(batch) {
  const moves = paintingMovements(batch, []).filter((m) => m.kind === 'issue');
  if (!moves.length) return null;
  const rec = issueRecord({
    orderLabel: `دهان${batch.supplierId ? ' · ' + ((state.suppliers || []).find((x) => x.id === batch.supplierId) || {}).name || '' : ''}`,
    date: batch.date, warehouseId: MAIN_WAREHOUSE_ID,
    note: `دفعة دهان ${batch.id}`,
    lines: moves.map((m) => ({ profileSystem: m.profileSystem, role: m.role, color: m.color, bars: m.bars, barLengthMm: m.barLengthMm }))
  });
  rec.workshopId = wid();
  rec.paintingBatchId = batch.id;
  await db.put('issues', rec);
  state.issues = upsertIssue(state.issues || [], rec);
  return rec;
}

async function savePaintingReturnDocs(batch, ret) {
  const moves = paintingMovements(batch, [ret]).filter((m) => m.kind === 'delivery');
  const made = [];
  for (const m of moves) {
    const rec = {
      id: `dlv-${ret.id}-${made.length + 1}`,
      kind: 'delivery',
      supplierId: batch.supplierId || null,
      date: ret.date,
      profileSystem: m.profileSystem, role: m.role, color: m.color,
      bars: m.bars, barLengthMm: m.barLengthMm,
      totalKg: null, kgPerBar: null, kgPerM: null, pricePerKg: null, pricePerBar: null,
      amount: null, terms: 'credit', invoiceNo: '',
      note: `مرتجع دهان مرفوض · دفعة ${batch.id}`,
      source: 'painting', ref: ret.id, paintingBatchId: batch.id,
      workshopId: wid()
    };
    await db.put('deliveries', rec);
    state.deliveries = [...(state.deliveries || []), rec];
    made.push(rec);
  }
  return made;
}

function viewQuote(orderId) {
  const order = orderForDoc(orderId);
  if (!order) { toast('الأمر مش موجود'); location.hash = '#/orders'; return; }
  const isDesign = !!order.isDesignQuote;
  const versions = versionsOf(orderId, state.quotes || []);
  const st = quoteStatus(versions);
  const qCustomer = (state.customers || []).find((c) => c.id === order.customerId) || order.customer || {};
  const diff = st.approved && st.latest && st.stale ? diffVersions(st.approved, st.latest) : null;
  setHeader('عرض السعر', isDesign ? `#/design/${esc(order.designId)}` : `#/order/${orderId}`);
  view().innerHTML = `
    ${(() => {
      const plan = order.instalments;
      if (!plan || !(plan.lines || []).length) return '';
      const inv = (state.invoices || []).find((i) => i.orderId === order.id);
      const paid = inv ? paidFromDocs(inv.id, state.payments || []) : 0;
      const rows = instalmentStatus(plan, paid, todayISO());
      return `<div class="card">
        <h2>${t('inst.title')}</h2>
        <div class="sum"><span>${t('inst.total')}</span><b>${egp(planTotal(plan))}</b></div>
        <div class="sum"><span>${t('inst.paid')}</span><span>${egp(paid)}</span></div>
        ${overdueAmount(plan, paid, todayISO()) ? `<div class="sum"><span>${t('inst.overdue')}</span><b style="color:var(--accent)">${egp(overdueAmount(plan, paid, todayISO()))}</b></div>` : ''}
        ${rows.map((l) => `<div class="sum"><span>${t('inst.row', { n: l.no, d: l.due })}</span><span>${egp(l.amount)} · ${t('inst.st.' + l.status)}</span></div>`).join('')}
        <a class="btn block" href="#/order/${esc(orderId)}/instalments" style="margin-top:8px">${t('inst.edit')}</a>
      </div>`;
    })()}
    ${(() => {
      // «إيه الناقص» حالة لازم تتحدّث مع الإعدادات، مش لقطة محفوظة وقت الحساب.
      // الأمر المحفوظ بيفضل يقول «التكلفة ناقصة» حتى بعد ما الورشة تسجّل السعر/الوزن.
      // الأرقام المتفق عليها (السعر والتكلفة) بتفضل من النسخة المحفوظة — النقص بس هو اللي بيتحسب.
      let miss = (order.missingPrices || []).filter(Boolean);
      try {
        const live = computeOrder(applyColourPrices(draftFromOrder(order), state.settings), state.settings);
        if (live && live.cost) miss = (live.cost.missing || []).filter(Boolean);
      } catch (e) { void e; }
      return miss.length ? costWarningBanner(miss, 'quote') : '';
    })()}
    ${estimatedPriceNote(order, state.settings) ? `<div class="card" style="border-color:#e8c9a0;background:#fff9f0">${estimatedPriceNote(order, state.settings)}</div>` : ''}
    <div class="card">
      <h2>العرض الحالي</h2>
      ${order.isDesignQuote ? (() => { const d = (state.designs || []).find((x) => x.id === order.designId); const line = d ? finishLine(d.room) : ''; return line ? `<div class="sum"><span>${t('rf.title')}</span><span>${esc(line)}</span></div>` : ''; })() : ''}
      <div class="sum"><span>عدد النسخ</span><span>${esc(st.count)}</span></div>
      <div class="sum"><span>أحدث نسخة</span><span>${st.latest ? `نسخة ${esc(st.latest.version)} · ${esc(st.latest.date)}${st.latest.total != null ? ' · ' + egp(st.latest.total) : ''}` : 'مفيش'}</span></div>
      <div class="sum"><span>النسخة المعتمدة</span><b>${st.approved ? `نسخة ${esc(st.approved.version)} · ${esc(st.approved.approved.by)} · ${esc(st.approved.approved.at)}` : 'لسه مفيش موافقة'}</b></div>
      ${st.stale ? '<p class="muted" style="color:var(--accent)">فيه تعديل بعد الموافقة — محتاج موافقة جديدة من العميل.</p>' : ''}
      <div class="row" style="gap:8px;margin-top:8px">
        <a class="btn" id="qPrint" href="#/order/${esc(orderId)}/print/quote" style="flex:1;text-align:center">${esc(t('q.print'))}</a>
        <a class="btn" id="qWa" href="#" target="_blank" rel="noopener" style="flex:1;text-align:center">${esc(t('q.whatsapp'))}</a>
      </div>
      <div class="field" style="margin-top:8px"><label>${esc(t('q.deliveryDays'))}</label>
        <input id="qDelivery" type="text" inputmode="numeric" value="${order.deliveryDays ? arDigits(order.deliveryDays) : ''}" placeholder="${t('q.deliveryDaysPh')}"></div>
      <button class="btn primary block" id="qNew" style="margin-top:8px">اعمل نسخة عرض من الحساب الحالي</button>
      ${st.approved && !quoteUsedInOrder(st.approved, state.orders || []) ? '<button class="btn block" id="qToOrder" style="margin-top:8px">اعمل أمر شغل من العرض المعتمد</button>' : ''}
      ${st.approved && quoteUsedInOrder(st.approved, state.orders || []) ? '<p class="muted" style="font-size:12px">العرض ده اتعمل منه أمر شغل خلاص.</p>' : ''}
    </div>
    ${diff ? `<div class="card">
      <h2>اللي اتغير بعد الموافقة</h2>
      <div class="sum"><span>الإجمالي</span><span>${egp(diff.totalFrom)} → ${egp(diff.totalTo)}</span></div>
      <div class="sum"><span>الفرق</span><b>${diff.totalDelta > 0 ? '+' : ''}${egp(diff.totalDelta)}</b></div>
      ${diff.added.map((it) => `<div class="sum"><span>+ ${esc(it.name)}</span><span>${it.total != null ? egp(it.total) : ''}</span></div>`).join('')}
      ${diff.removed.map((it) => `<div class="sum"><span>− ${esc(it.name)}</span><span>${it.total != null ? egp(it.total) : ''}</span></div>`).join('')}
      ${diff.changed.map((c) => `<div class="sum"><span>~ ${esc(c.item.name)}</span><span>${c.fields.map((f) => `${esc(f.field)}: ${esc(f.from)} → ${esc(f.to)}`).join(' · ')}</span></div>`).join('')}
    </div>` : ''}
    <div class="list">
      ${versions.length ? [...versions].reverse().map((v) => `<div class="item">
        <div class="grow"><div class="name">نسخة ${esc(v.version)} · ${esc(arDate(v.date))}</div>
          <div class="sub">${v.total != null ? egp(v.total) : 'السعر مش متسجل'}${v.perM2 ? ` · ${egp(v.perM2)}/م²` : ''} · ${esc(v.items.length)} بند</div>
          <div class="sub" style="font-size:12px">${v.approved ? `معتمدة: ${esc(v.approved.by)} · ${esc(v.approved.at)}${v.approved.channel ? ' · ' + esc(v.approved.channel) : ''}` : 'مش معتمدة'}</div>
        </div>
        ${v.approved ? '<span class="muted">✓</span>' : `<button class="btn" data-ok="${esc(v.id)}">موافقة</button>`}
      </div>`).join('') : '<div class="empty">مفيش نسخ لسه. اعمل أول نسخة.</div>'}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  // deliveryDays: saved on the order, printed on the quote
  const delInp = root.querySelector('#qDelivery');
  if (delInp) delInp.onchange = async () => {
    const raw = String(delInp.value).replace(/[^0-9\u0660-\u0669]/g, '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
    const n = Number(raw);
    order.deliveryDays = Number.isFinite(n) && n > 0 ? n : null;
    try { await db.put('orders', order); } catch (e) { void e; }
    toast(t('q.deliverySaved'));
  };
  // whatsapp: short message with the quote number and total; the sheet goes via print
  const waLink = root.querySelector('#qWa');
  if (waLink) {
    const num = waNumber(qCustomer.whatsapp || qCustomer.phone || '');
    const total = (st.latest && st.latest.total) || order.total || null;
    const msg = t('q.waMsg', {
      n: (state.settings.workshop || {}).name || '',
      v: st.latest ? st.latest.version : 1,
      t: total ? egp(total) : ''
    });
    waLink.href = num ? `https://wa.me/${num}?text=${encodeURIComponent(msg)}` : '#';
    if (!num) { waLink.style.opacity = '.5'; waLink.onclick = (e) => { e.preventDefault(); toast(t('q.noPhone')); }; }
  }
  root.querySelector('#qNew').onclick = async () => {
    let computed = {};
    try { computed = computeOrder(applyColourPrices(draftFromOrder(order), state.settings), state.settings); } catch (e) { void e; }
    const v = quoteVersion(order, computed, { version: nextVersionNumber(versions), terms: (order.terms && order.terms.name) || '' });
    v.workshopId = wid();
    await db.put('quotes', v);
    state.quotes = [...(state.quotes || []), v];
    toast(`نسخة ${v.version} اتحفظت`);
    viewQuote(orderId);
  };
  const toOrder = root.querySelector('#qToOrder');
  if (toOrder) toOrder.onclick = async () => {
    const q = st.approved;
    if (!q) return;
    if (!await confirmSheet(`أمر شغل جديد من عرض نسخة ${q.version}؟`)) return;
    state.draft = draftFromQuote(q, state.settings, { customerId: order.customerId });
    location.hash = '#/order/new';
  };
  root.querySelectorAll('[data-ok]').forEach((b) => {
    b.onclick = async () => {
      const v = (state.quotes || []).find((q) => q.id === b.dataset.ok);
      if (!v) return;
      askSheet({
        title: 'مين وافق؟',
        label: 'اسم اللي وافق',
        value: (order.customer && order.customer.name) || 'العميل',
        validate: (x) => (String(x).trim() ? null : 'اكتب اسم اللي وافق'),
        onSave: (by) => askSheet({
          title: 'الموافقة جت إزاي؟',
          label: 'واتساب / تليفون / توقيع',
          value: 'واتساب',
          onSave: async (channel) => {
            const next = approveQuote(v, { by: String(by).trim(), channel: String(channel).trim(), date: todayISO() });
            await db.put('quotes', next);
            state.quotes = state.quotes.map((q) => (q.id === next.id ? next : q));
            toast('الموافقة اتسجلت');
            viewQuote(orderId);
          }
        })
      });
    };
  });
}
// ===== تجميع طلب الزجاج =====
function viewGlassOrder() {
  setHeader('طلب الزجاج', '#/shop');
  const open = (state.orders || []).filter((o) => deliveryOf(o).stage !== 'installed');
  const g = glassOrderFor(open, (o) => {
    try { return materialsOf(o).report; } catch (e) { return null; }
  }, state.settings);
  const buy = g.purchase;
  view().innerHTML = `
    <div class="card">
      <h2>زجاج كل الأوامر المفتوحة</h2>
      <p class="muted">نفس النوع والمقاس بيتجمعوا في سطر واحد بعدد إجمالي، عشان تتشرى مرة واحدة. الهالك ${esc(buy.wastePct)}٪ (رقم في الإعدادات).</p>
      <div class="sum"><span>أوامر</span><span>${esc(g.orders)}</span></div>
      <div class="sum"><span>قطع زجاج</span><span>${esc(g.totals.pieces)}</span></div>
      <div class="sum"><span>مساحة</span><b>${esc(g.totals.areaM2)} م²</b></div>
      <div class="sum"><span>المطلوب شراؤه (+هالك)</span><b>${esc(buy.totalBuy)} م²</b></div>
      ${buy.totalAmount != null ? `<div class="sum"><span>تقدير المبلغ</span><b>${egp(buy.totalAmount)}</b></div>` : '<p class="muted">فيه نوع زجاج من غير سعر مسجل.</p>'}
    </div>
    <div class="card">
      <h2>قايمة الشراء</h2>
      ${buy.rows.length ? buy.rows.map((r) => `<div class="sum"><span>${esc(r.glassName)}</span>
        <span>${esc(r.pieces)} قطعة · ${esc(r.areaM2)} م² · يتشرى ${esc(r.buyM2)} م²${r.pricePerM2 ? ' · ' + egp(r.pricePerM2) + '/م²' : ' · السعر مش متسجل'}</span></div>`).join('')
        : '<p class="muted">مفيش زجاج في الأوامر المفتوحة.</p>'}
    </div>
    <div class="card">
      <h2>التفصيل بالمقاس</h2>
      ${g.lines.length ? g.lines.map((l) => `<div class="sum"><span>${esc(l.glassName)} · ${esc(l.wCm)}×${esc(l.hCm)} سم<br><span class="muted" style="font-size:12px">${l.orders.map((o) => esc(o.orderLabel) + ' (' + esc(o.qty) + ')').join(' · ')}</span></span><span>${esc(l.qty)} قطعة · ${esc(l.areaM2)} م²</span></div>`).join('')
        : '<p class="muted">مفيش بنود.</p>'}
    </div>
    <button class="btn block" id="glPrint">طباعة طلب الزجاج</button>
    <div style="height:12px"></div>`;
  view().querySelector('#glPrint').onclick = () => window.print();
}
// ===== نسخة احتياطية إجبارية + عمليات خطيرة =====
async function downloadBackupNow(fileName) {
  const data = { settings: state.settings, counters: state.counters };
  for (const name of BACKUP_STORES) data[name] = await db.getAll(name);
  const payload = await encodeBackupFile(makeBackup(data, { workshop: (state.settings.workshop || {}).name || '' }));
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || backupFileName((state.settings.workshop || {}).name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}

// ===== حذف عميل (من شاشة العميل) =====
function customerDeleteCard(customer) {
  // كل المخازن اللي بتشاور على العميل — كان بيتبعت ٨ بس، فالباقي بيتحسب صفر وما بيتشالش
  const cascade = customerCascade(customer.id, {
    customers: state.customers, orders: state.orders, invoices: state.invoices, payments: state.payments,
    returns: state.returns, quotes: state.quotes, issues: state.issues, offcuts: state.offcuts,
    accessoryIssues: state.accessoryIssues || [], paintings: state.paintings || [],
    paintingReturns: state.paintingReturns || [], designs: state.designs || [],
    rooms: state.rooms || [], measurements: state.measurements || [],
    maintenance: state.maintenance || [], remakes: state.remakes || [], scans: state.scans || []
  });
  return `<div class="card" style="border:1px solid #e0b4b4">
    <h2>حذف العميل</h2>
    <p class="muted">هيتشال: ${esc(cascadeSummary(cascade))}. الأول بتتنزّل نسخة احتياطية، وبعدها تكتب «${esc(CUSTOMER_DELETE_WORD)}».</p>
    <button class="btn block" id="delCustBtn">احذف العميل ومستنداته</button>
    <div class="muted" id="delCustOut" style="margin-top:6px"></div>
  </div>`;
}

function bindCustomerDelete(customer, rerender) {
  const root = view();
  const btn = root.querySelector('#delCustBtn');
  if (!btn || session.role !== 'owner') return;
  btn.onclick = async () => {
    if (session.role !== 'owner') { toast('الحذف لصاحب الورشة بس'); return; }
    // نفس قايمة المستندات اللي الكارت بيعرضها — قبل كده الحذف كان بيمسح ٧ مخازن
    // وصرف الإكسسوار ودفعات الدهان والتصميمات كانت بتفضل يتيمة على أمر مش موجود.
    const cascade = customerCascade(customer.id, {
      customers: state.customers, orders: state.orders, invoices: state.invoices, payments: state.payments,
      returns: state.returns, quotes: state.quotes, issues: state.issues, offcuts: state.offcuts,
      accessoryIssues: state.accessoryIssues || [], paintings: state.paintings || [],
      paintingReturns: state.paintingReturns || [], designs: state.designs || [],
      rooms: state.rooms || [], measurements: state.measurements || [],
      maintenance: state.maintenance || [], remakes: state.remakes || [], scans: state.scans || []
    });
    if (!await confirmSheet(`هيتشال: ${cascadeSummary(cascade)}\n\nهننزّل نسخة احتياطية الأول. نكمل؟`)) return;
    await downloadBackupNow(safetyBackupName((state.settings.workshop || {}).name, todayISO()));
    const typed = await new Promise((resolve) => askSheet({
      title: 'تأكيد الحذف',
      label: `اكتب «${CUSTOMER_DELETE_WORD}» للتأكيد النهائي`,
      okText: 'احذف',
      onSave: (v) => { resolve(v); },
      onCancel: () => resolve(null)
    }));
    if (!confirmWord(typed, CUSTOMER_DELETE_WORD)) { toast('الحذف اتلغى'); return; }
    const out = root.querySelector('#delCustOut');
    if (out) out.textContent = 'بيتشال...';
    for (const id of cascade.ids.payments) await db.del('payments', id);
    for (const id of cascade.ids.returns) await db.del('returns', id);
    for (const id of cascade.ids.quotes) await db.del('quotes', id);
    for (const id of cascade.ids.issues) await db.del('issues', id);
    for (const id of cascade.ids.offcuts) await db.del('offcuts', id);
    for (const id of cascade.ids.invoices) await db.del('invoices', id);
    for (const id of cascade.ids.orders) await db.del('orders', id);
    // المستندات اليتيمة (إكسسوار · دهان · تصميمات · مساقط · مقاسات · صيانة · إعادة · مسحات)
    for (const [store, ids] of Object.entries(cascade.stores || {})) {
      for (const id of ids) await db.del(store, id);
    }
    await db.del('customers', customer.id);
    state.payments = (state.payments || []).filter((x) => !cascade.ids.payments.includes(x.id));
    state.returns = (state.returns || []).filter((x) => !cascade.ids.returns.includes(x.id));
    state.quotes = (state.quotes || []).filter((x) => !cascade.ids.quotes.includes(x.id));
    state.issues = (state.issues || []).filter((x) => !cascade.ids.issues.includes(x.id));
    state.offcuts = (state.offcuts || []).filter((x) => !cascade.ids.offcuts.includes(x.id));
    state.invoices = (state.invoices || []).filter((x) => !cascade.ids.invoices.includes(x.id));
    state.orders = (state.orders || []).filter((x) => !cascade.ids.orders.includes(x.id));
    for (const [store, ids] of Object.entries(cascade.stores || {})) {
      state[store] = (state[store] || []).filter((x) => !ids.includes(x.id));
    }
    state.customers = (state.customers || []).filter((x) => x.id !== customer.id);
    toast('العميل ومستنداته اتشالوا');
    location.hash = '#/customers';
    rerender && rerender();
  };
}

// ===== تصفير الدفتر (من الإعدادات) =====
function viewDanger() {
  setHeader('تصفير الدفتر', '#/settings');
  const plan = resetPlan({
    customers: state.customers, orders: state.orders, invoices: state.invoices, payments: state.payments,
    returns: state.returns, quotes: state.quotes, issues: state.issues, offcuts: state.offcuts,
    deliveries: state.deliveries, supplierMoves: state.supplierMoves, purchaseRequests: state.purchaseRequests,
    paintings: state.paintings, paintingReturns: state.paintingReturns, counts: state.counts,
    adjustments: state.adjustments, expenses: state.expenses, attendance: state.attendance,
    wages: state.wages, maintenance: state.maintenance, transfers: state.transfers,
    reconciliations: state.reconciliations, gallery: state.gallery
  });
  // ===== ترحيل العربون: فواتير اتسجل عليها مدفوع من غير مستند =====
  const migPlan = planDepositMigration({ invoices: billingDocs().invoices, payments: billingDocs().payments });
  const migLog = (state.settings.activity || []).filter((e) => e.kind === 'deposit-migration').slice(0, 3);
  view().innerHTML = `
    <div class="card">
      <h2>ترحيل العربون</h2>
      <p class="muted">بعض الفواتير القديمة اتسجل عليها «مدفوع» من غير مستند دفعة، فالفلوس بتظهر في كشف الحساب وتغيب عن الخزنة. الترحيل بيعمل مستند دفعة بالفرق بتاريخ الفاتورة وملاحظة «عربون كان متسجل على الفاتورة بس». مفيش حاجة بتتغير غير لما تدوس الزر، والتشغيل التاني مش بيكرر مستند.</p>
      ${migPlan.rows.length ? `
        <div class="sum" style="font-weight:700"><span>الفواتير اللي هتترحّل</span><span>${migPlan.count}</span></div>
        <div class="sum"><span>إجمالي الفرق</span><b>${egp(migPlan.totalDiff)}</b></div>
        <div style="overflow-x:auto;margin-top:8px">
          <table style="width:100%;border-collapse:collapse;font-size:12.5px">
            <tr class="muted"><th style="text-align:right;padding:4px">فاتورة</th><th style="text-align:right;padding:4px">العميل</th><th style="text-align:right;padding:4px">التاريخ</th><th style="text-align:right;padding:4px">مدفوع مخزّن</th><th style="text-align:right;padding:4px">مستندات</th><th style="text-align:right;padding:4px">الفرق</th><th style="text-align:right;padding:4px">اللي هيتعمل</th></tr>
            ${migPlan.rows.map((r) => `<tr style="border-top:1px solid var(--line)">
              <td style="padding:4px">${esc(r.number || r.invoiceId)}</td>
              <td style="padding:4px">${esc(r.customer || '—')}</td>
              <td style="padding:4px">${esc(r.date || '—')}</td>
              <td style="padding:4px">${egp(r.stored)}</td>
              <td style="padding:4px">${egp(r.docs)}</td>
              <td style="padding:4px"><b>${egp(r.diff)}</b></td>
              <td style="padding:4px">${r.action === 'create' ? 'يتعمل مستند دفعة' : 'حالة شاذة — مش هتتلمس'}</td>
            </tr>`).join('')}
          </table>
        </div>
        ${migPlan.anomalies.length ? `<p class="muted" style="color:#a8681b">${migPlan.anomalies.length} فاتورة مستنداتها أكبر من المدفوع المخزّن — بتتعرض للمراجعة ومش بتتعدل.</p>` : ''}
        <button class="btn primary block" id="migRun" style="margin-top:10px" ${migPlan.count ? '' : 'disabled'}>نفّذ الترحيل (${migPlan.count} فاتورة)</button>
      ` : `<p class="muted">مفيش فواتير محتاجة ترحيل — كل مدفوع على الفواتير ليه مستند دفعة.</p>`}
      <div class="muted" id="migOut" style="margin-top:6px"></div>
      ${migLog.length ? `<div class="muted" style="font-size:12px;margin-top:8px">آخر تشغيل: ${migLog.map((e) => `${esc(String(e.at).slice(0, 10))} — ${esc(e.created)} مستند · ${egp(e.totalDiff)}`).join(' · ')}</div>` : ''}
    </div>
    <div class="card" style="border:1px solid #e0b4b4">
      <h2>تصفير الدفتر</h2>
      <p class="muted">بيشيل كل المستندات ويسيب الإعدادات (الأسعار والقطاعات والألوان والصنايعية والموردين والمستخدمين). قبل التنفيذ بتنزّل نسخة احتياطية إجبارية.</p>
      ${plan.rows.map((r) => `<div class="sum"><span>${esc(r.store)}</span><span>${esc(r.count)}</span></div>`).join('') || '<p class="muted">مفيش مستندات أصلاً.</p>'}
      <div class="sum" style="font-weight:700"><span>الإجمالي</span><span>${esc(plan.total)} سجل</span></div>
      <p class="muted" style="font-size:12px">بيتبقى: ${esc(plan.kept.join(' · '))}</p>
      <button class="btn block" id="resetBtn" ${plan.total ? '' : 'disabled'}>نزّل نسخة احتياطية وابدأ من جديد</button>
      <div class="muted" id="resetOut" style="margin-top:6px"></div>
    </div>`;
  const root = view();
  const migBtn = root.querySelector('#migRun');
  if (migBtn) {
    migBtn.onclick = async () => {
      const plan = planDepositMigration({ invoices: billingDocs().invoices, payments: billingDocs().payments });
      if (!plan.count) return;
      if (!await confirmSheet(`هيتعمل ${plan.count} مستند دفعة بإجمالي ${egp(plan.totalDiff)}. نكمل؟`)) return;
      migBtn.disabled = true;
      const out = root.querySelector('#migOut');
      if (out) out.textContent = 'بيتنفذ...';
      const result = applyDepositMigration({ invoices: billingDocs().invoices, payments: billingDocs().payments }, {
        accountId: defaultAccountId(state.settings), workshopId: wid()
      });
      for (const rec of result.created) {
        rec.currency = rec.currency || moneyCurrency().code;
  await db.put('payments', rec);
        state.payments.push(rec);
      }
      state.settings.activity = addActivity(state.settings.activity || [], migrationLogEntry(result));
      await saveWorkshop();
      await db.saveSettings(state.settings);
      if (out) out.textContent = `اتعمل ${result.created.length} مستند بإجمالي ${egp(result.totalDiff)}${result.plan.anomalies.length ? ` · ${result.plan.anomalies.length} حالة شاذة اتسابت` : ''}`;
      toast('الترحيل خلص');
      viewDanger();
    };
  }
  root.querySelector('#resetBtn').onclick = async () => {
    if (!await confirmSheet(`هيتشال ${plan.total} سجل من ${plan.rows.length} نوع.\nهننزّل نسخة احتياطية الأول. نكمل؟`)) return;
    await downloadBackupNow(safetyBackupName((state.settings.workshop || {}).name, todayISO()));
    const typed = await new Promise((resolve) => askSheet({
      title: 'تأكيد التصفير',
      label: `اكتب «${RESET_WORD}» للتأكيد النهائي`,
      okText: 'صفّر',
      onSave: (v) => { resolve(v); },
      onCancel: () => resolve(null)
    }));
    if (!confirmWord(typed, RESET_WORD)) { toast('التصفير اتلغى'); return; }
    const out = root.querySelector('#resetOut');
    if (out) out.textContent = 'بيتمسح...';
    for (const store of RESET_STORES) {
      try { await db.clearStore(store); } catch (e) { void e; }
    }
    for (const store of RESET_STORES) {
      const key = store;
      if (Array.isArray(state[key])) state[key] = [];
    }
    state.counters = { invoice: 0 };
    toast('الدفتر اتفضّى');
    location.hash = '#/';
  };
}
// ===== كارت مقاسات العميل =====
function customerMeasurementsCard(customer) {
  const last = lastMeasurements(customer.id, state.measurements || []);
  const sug = suggestOpenings(customer.id, state.measurements || []);
  if (!last) return '';
  return `<div class="card" id="msrCard">
    <h2>آخر المقاسات</h2>
    <p class="muted">${esc(sug.note)} · ${esc(measurementsSummary(last))}</p>
    ${(sug.openings || []).map((o) => `<div class="sum"><span>${esc(o.name)}${o.colour ? ' · ' + esc(o.colour) : ''}${o.timesUsed > 1 ? ` <span class="muted">(اتقالت ${esc(o.timesUsed)} مرات)</span>` : ''}</span>
      <span>${o.wCm ? esc(o.wCm) + '×' + esc(o.hCm) + ' سم' : ''} · ${esc(o.qty)}</span></div>`).join('')}
    <p class="muted" style="font-size:12px">بتتحفظ لوحدها مع كل أمر. لما تعمل أمر جديد للعميل ده، المقاسات دي موجودة في سجل مقاساته.</p>
  </div>`;
}
// ===== تصدير Excel لكل تقرير =====
function viewExport() {
  setHeader('تصدير Excel', '#/reports');
  if (!hasPro(state.settings, 'excel')) { view().innerHTML = proGate('excel', { hint: t('pro.hint.excel') }); return; }
  const S = state.settings;
  const bal = stockBalances(stockDocs());
  const month = todayISO().slice(0, 7);
  const helpers = {
    stockBalances: bal,
    aging: agingOf(),
    payroll: monthPayroll(state.workers || [], state.wages || [], state.attendance || [], S, month),
    reservations: allocateReservations((state.orders || []).filter((o) => deliveryOf(o).stage !== 'installed'), {
      reportOf: (o) => { try { return materialsOf(o).report; } catch (e) { return null; } },
      deliveries: state.deliveries || [], issues: state.issues || [], offcuts: state.offcuts || [],
      adjustments: state.adjustments || [], returns: state.returns || []
    }),
    glass: glassOrderFor((state.orders || []).filter((o) => deliveryOf(o).stage !== 'installed'),
      (o) => { try { return materialsOf(o).report; } catch (e) { return null; } }, S),
    painting: paintingSummary(state.paintings || [], state.paintingReturns || [])
  };
  const ds = datasets(state, helpers);
  view().innerHTML = `
    <div class="card">
      <h2>تصدير</h2>
      <p class="muted">كل تقرير بيتنزّل ملف CSV بيفتح في Excel بالعربي على طول (بترميز UTF-8). الأعمدة بأسماء عربية، والأرقام زي ما هي على الشاشة.</p>
    </div>
    <div class="list">
      ${ds.map((d) => `<div class="item">
        <div class="grow"><div class="name">${esc(d.name)}</div>
          <div class="sub">${esc(d.rows.length)} صف · ${esc(d.columns.length)} عمود</div></div>
        <button class="btn" data-ds="${esc(d.key)}" ${d.rows.length ? '' : 'disabled'}>تنزيل</button>
      </div>`).join('')}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelectorAll('[data-ds]').forEach((b) => {
    b.onclick = () => {
      const d = ds.find((x) => x.key === b.dataset.ds);
      if (!d) return;
      const csv = toCSV(d.columns, d.rows);
      const blob = new Blob([csvBlobText(csv)], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = csvFileName(d.name, todayISO());
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast(`${d.name}: ${d.rows.length} صف`);
    };
  });
}
const assistantPermissions = () => {
  const role = session.role;
  return { stock: canAccess(role,'/stock'), help: canAccess(role,'/help'), design: canAccess(role,'/order'),
    debt: ['owner','acc'].includes(role), invoice: ['owner','acc'].includes(role),
    supplier: ['owner','acc','store'].includes(role), profit: role === 'owner' };
};

function openGlobalAssistant() {
  if (isLocked() || $('#globalAsst').hidden || $('#askWorkshop')) return;
  const hash = location.hash;
  const contextKey = () => JSON.stringify([location.hash,wid(),session.userId,session.role]);
  const context = contextKey();
  const valid = () => !isLocked() && context === contextKey();
  const permitted = assistantPermissions();
  const dialog = document.createElement('dialog');
  dialog.id = 'askWorkshop';
  dialog.className = 'no-print';
  dialog.setAttribute('aria-labelledby','askWorkshopTitle');
  dialog.innerHTML = `<div class="row" style="justify-content:space-between"><h2 id="askWorkshopTitle">مساعد الورشة</h2><button type="button" class="btn" id="askWorkshopClose">اقفل</button></div>
    <form id="askWorkshopForm"><label for="askWorkshopInput">عايز تسأل عن إيه؟</label><div class="row">
    <input id="askWorkshopInput" maxlength="160" autocomplete="off" placeholder="مثال: مين عليه فلوس؟" required><button class="btn primary" type="submit">اسأل</button></div></form>
    <p class="muted" id="askWorkshopExamples">${esc([permitted.debt && 'مين عليه فلوس؟',permitted.stock && 'فاضل كام من جامبو 100؟',permitted.invoice && 'اعمل فاتورة لاسم العميل'].filter(Boolean).join(' · '))}</p>
    <div id="askWorkshopStatus" aria-live="polite"></div>`;
  document.body.append(dialog);
  const q = $('#askWorkshopInput',dialog), out = $('#askWorkshopStatus',dialog);
  const close = () => { if (dialog.open) dialog.close(); dialog.remove(); };
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  $('#askWorkshopClose',dialog).onclick = close;
  const row = (name,value) => `<div class="sum"><span>${esc(name)}</span><b>${esc(value)}</b></div>`;
  const link = (path,name) => canAccess(session.role,path) ? `<a class="btn block" style="margin-top:8px" href="#${esc(path)}" data-asst-link>${esc(name)}</a>` : '';
  const msg = text => `<p class="muted">${esc(text)}</p>`;
  const orderId = hash.match(/^#\/order\/([^/]+)(?:\/|$)/)?.[1];
  const customerId = hash.match(/^#\/customer\/([^/]+)(?:\/|$)/)?.[1];
  const supplierId = hash.match(/^#\/supplier\/([^/]+)(?:\/|$)/)?.[1];
  const currentOrder = state.orders.find(o => o.id === orderId);
  const displayName = o => customerOf(o.customerId)?.name || o.customer?.name || '';
  function show(html) {
    if (!valid()) { close(); return; }
    out.innerHTML = html;
    out.querySelectorAll('[data-asst-link]').forEach(a => a.addEventListener('click',e=>{e.preventDefault();const target=a.getAttribute('href');close();location.hash=target;}));
  }
  const orderScreen = id => id ? `/order/${encodeURIComponent(id)}` : '/orders';
  const invoiceLink = inv => msg('الأمر ده ليه فاتورة بالفعل. ماعملتش فاتورة تانية.') + link(`/invoice/${encodeURIComponent(inv.id)}`,'افتح الفاتورة رقم '+inv.number);
  const existingInvoice = o => state.invoices.find(i=>i.orderId===o.id);
  function choose(rows, label, render, prompt) {
    show(msg(prompt) + rows.map((r,i)=>`<button type="button" class="btn block" style="margin-bottom:6px" data-asst-choice="${i}">${esc(label(r))}</button>`).join(''));
    out.querySelectorAll('[data-asst-choice]').forEach(b=>b.onclick=()=>{if(valid()) render(rows[Number(b.dataset.asstChoice)]);});
  }
  function invoicePreview(o) {
    if (!valid() || !permitted.invoice) return;
    const old = existingInvoice(o);
    if (old) {show(invoiceLink(old)); return;}
    const issues = orderChecklist(o,{priceLocked:o.priceLocked});
    if (!displayName(o) || !o.lines?.length || o.invoiceId || !(Number(o.total)>0) || issues.length || o.lines.some(l=>!l.name || l.missingPrice || !(Number(l.pricePerM2)>0) || !(Number(l.total)>0))) {
      show(msg('الأمر ناقص أو السعر مش مسجل. ماحفظتش فاتورة.') + link(orderScreen(o.id),'افتح أمر الشغل')); return;
    }
    const propose = (order, invoices, counter, settings=state.settings, customer=customerOf(order.customerId)||order.customer) => {
      const invoice = {...invoiceFromOrder(order,nextInvoiceNumber(invoices,counter),{customer,settings}),workshopId:wid()};
      const payment = depositRecord(invoice,{accountId:defaultAccountId(settings),workshopId:wid(),amount:Number(order.deposit)||0});
      return {invoice,payment};
    };
    const stable = ({invoice,payment}) => JSON.stringify([invoice.number,invoice.date,invoice.orderId,invoice.customerId,invoice.customer,invoice.lines,invoice.extras,invoice.total,invoice.taxAmount,invoice.taxRate,invoice.taxReason,invoice.taxWorkshopNumber,invoice.taxCustomerNumber,payment?.amount,payment?.accountId]);
    const draft = propose(o,state.invoices,state.counters.invoice);
    const path=`#/invoice/draft/${encodeURIComponent(o.id)}`;
    const invoiceSession=JSON.stringify([wid(),session.userId,session.role]);
    const same=()=>!isLocked() && location.hash===path && assistantInvoiceDraft===draft && invoiceSession===JSON.stringify([wid(),session.userId,session.role]) && assistantPermissions().invoice;
    const draftStatus=text=>{const el=$('#draftInvoiceStatus');if(el)el.textContent=text;};
    draft.workshopId=wid();
    draft.confirm=async()=>{
      const commit=$('#askWorkshopCommit');
      if (!commit || commit.disabled || !same()) return;
      commit.disabled=true;
      try {
        const result = await db.commitAssistantInvoice(o.id,({order,invoices,counters,workspaces,customers}) => {
          if (!same() || !commit.isConnected || !order || !inWs(order)) return {status:'cancelled'};
          const taken = invoices.find(i=>i.orderId===o.id && inWs(i));
          if (taken) return {status:'existing',existing:taken};
          if (order.invoiceId || JSON.stringify(order)!==JSON.stringify(o)) return {status:'changed'};
          const settings=workspaces.find(w=>w.id===wid())?.settings || state.settings;
          const user=usersOf(settings).find(u=>u.id===session.userId);
          if (lockEnabled(settings) && !['owner','acc'].includes(user?.role)) return {status:'changed'};
          const customer=order.customerId ? customers.find(c=>c.id===order.customerId && inWs(c)) : order.customer;
          if (!customer) return {status:'changed'};
          const fresh = propose(order,invoices.filter(inWs),counters.invoice,settings,customer);
          if (stable(fresh)!==stable(draft)) return {status:'changed'};
          return {status:'save',invoice:fresh.invoice,payment:fresh.payment};
        });
        if (result.status==='save') {
          if (same()) { await loadAll(); state.counters.invoice=result.invoice.number; assistantInvoiceDraft=null;location.replace(`#/invoice/${encodeURIComponent(result.invoice.id)}`);toast('الفاتورة اتحفظت.'); }
        } else if (same() && result.status==='existing') {assistantInvoiceDraft=null;location.replace(`#/invoice/${encodeURIComponent(result.existing.id)}`);}
        else if (same() && result.status==='changed') draftStatus('الأمر أو رقم الفاتورة اتغير. ارجع للأمر وراجع قبل ما تحاول تاني. ماحفظتش فاتورة.');
      } catch { if(same()) draftStatus('الحفظ ماكملش. افتح أمر الشغل واتأكد قبل ما تحاول تاني.'); }
      finally {commit.disabled=false;}
    };
    assistantInvoiceDraft=draft;close();location.hash=path;
  }
  function invoiceRequest(query) {
    const here = currentOrder || state.orders.find(o=>o.customerId===customerId);
    const hereCustomer = here ? customerOf(here.customerId) || {id:here.customerId,name:displayName(here)} : null;
    const defaultHere = !query || /^(العميل ده|عميل ده|امر ده|الامر ده|الامر الحالي)$/.test(query);
    if (defaultHere && currentOrder) {invoicePreview(currentOrder);return;}
    const customers = defaultHere ? (hereCustomer ? [hereCustomer] : []) : requestMatches(query,state.customers);
    const forCustomer = c => {
      const orders=state.orders.filter(o=>(o.customerId ? o.customerId===c.id : !!c.name && displayName(o)===c.name));
      if (currentOrder && orders.includes(currentOrder)) {invoicePreview(currentOrder);return;}
      const pending=orders.filter(o=>!o.invoiceId && !existingInvoice(o));
      const options=pending.length ? pending : orders;
      if (options.length===1) {invoicePreview(options[0]);return;}
      if (options.length) {choose(options,o=>`${c.name} · ${arDate(o.date)} · ${egp(o.total)} · ${o.id}`,invoicePreview,'تقصد أنهي أمر شغل؟');return;}
      show(msg('مش لاقي أمر شغل متسجل للعميل ده. ماعملتش فاتورة.')+link('/orders','افتح أوامر الشغل'));
    };
    if (customers.length===1) forCustomer(customers[0]);
    else if(customers.length>1) choose(customers,c=>`${c.name}${c.phone?' · '+c.phone:''}`,forCustomer,'تقصد أنهي عميل؟');
    else show(msg('مش لاقي العميل أو أمر الشغل. افتح الأمر أو اكتب اسم العميل زي ما هو متسجل.')+link('/orders','افتح أوامر الشغل'));
  }
  function stockRequest(query) {
    const balances=stockBalances(stockDocs());
    const rows=reservedByGroup(reservationsNow().rows,balances);
    const name = r=>state.settings.profileSystems?.[r.profileSystem]?.name || r.profileSystem;
    const sectors = [...new Map(rows.map(r=>[r.profileSystem,r])).values()];
    const label=r=>`${name(r)} · ${roleAr(r.role)}${r.color?' · '+r.color:''}`;
    const print = hits => show(hits.map(r=>row(label(r),`${r.onHand} عود في المخزن · ${r.available} متاح${r.reserved?` · ${r.reserved} محجوز`:''}`)).join('')+link('/stock','افتح المخزون والمشتريات'));
    if (!query && sectors.length) {choose(sectors,name,r=>print(rows.filter(x=>x.profileSystem===r.profileSystem)),'تقصد أنهي قطاع؟');return;}
    const hits=requestMatches(query,rows,r=>`${name(r)} ${r.profileSystem} ${roleAr(r.role)} ${r.color}`);
    if (!hits.length) {show(msg('مش لاقي البند ده في رصيد القطاعات المتسجل. ماقدرش أقول إن الرصيد صفر.')+link('/stock','افتح المخزون والمشتريات'));return;}
    if (new Set(hits.map(r=>r.profileSystem)).size>1) {choose(sectors.filter(s=>hits.some(r=>r.profileSystem===s.profileSystem)),name,s=>print(hits.filter(r=>r.profileSystem===s.profileSystem)),'تقصد أنهي قطاع؟');return;}
    print(hits);
  }
  function answer(request) {
    if (request.kind !== 'help' && !permitted[request.kind]) {show(msg('مش متاح للصلاحية دي.'));return;}
    if (request.kind==='invoice') {invoiceRequest(request.query);return;}
    if (request.kind==='stock') {stockRequest(request.query);return;}
    if (request.kind==='debt') {
      const named = request.query.replace(/(?:^| )(?:مين|عليه|عليهم|علي|فلوس|اللي|العميل|عميل|العملاء|المديونين|مديون|مديونيات|عندي|كام|مبلغ|متبقي|عند)(?= |$)/g,' ').trim();
      const cHere = customerOf(customerId || currentOrder?.customerId);
      const customers = named ? requestMatches(named,state.customers) : request.query.includes('مين') ? state.customers : cHere ? [cHere] : state.customers;
      const balances=customers.map(c=>({c, amount:customerNet(c).outstanding}));
      const owed=balances.filter(r=>r.amount>0).sort((a,b)=>b.amount-a.amount);
      show((!customers.length?msg('مش لاقي عميل بالاسم ده.'):!owed.length?msg('مفيش مبالغ مستحقة في الحسابات دي.'):owed.map(r=>row(r.c.name,egp(r.amount))).join(''))+link('/aging','افتح أعمار الديون')+link('/customers','افتح العملاء'));return;
    }
    if (request.kind==='supplier') {
      const named=request.query.replace(/(?:^| )(?:عليا|علي|كام|للمورد|المورد|مورد|للموردين|مستحق|ايه|بتاع|ده)(?= |$)/g,' ').trim();
      const suppliers=named?requestMatches(named,state.suppliers):state.suppliers.filter(s=>s.id===supplierId);
      const paint=s=>{const b=supplierBalanceOf(s);
        show(row(s.name,(()=>{const w=supplierBalanceLabel(b);return w.amount?`${egp(w.amount)} ${w.label}`:'مفيش رصيد مستحق';})())+link(`/supplier/${encodeURIComponent(s.id)}`,'افتح كشف حساب المورد'));};
      if(suppliers.length===1) paint(suppliers[0]);
      else if(suppliers.length>1 || (!named && state.suppliers.length)) choose(suppliers.length?suppliers:state.suppliers,s=>s.name,paint,'تقصد أنهي مورد؟');
      else show(msg('مش لاقي المورد ده.')+link('/suppliers','افتح الموردين'));
      return;
    }
    if (request.kind==='profit') {
      if (!/^(?:صافي )?(?:الربح|ربح|المكسب|مكسب)(?: (?:الشهر|شهر|ده|الحالي|كام|السنه))*$/.test(request.query) || /السنه/.test(request.query)) {show(msg('أقدر أقولك صافي ربح الشهر الحالي. للفترة التانية افتح المصاريف والتقارير.')+link('/expenses','افتح المصاريف والتقارير'));return;}
      const month=todayISO().slice(0,7), p=workshopMonthProfit(month);
      show(row('صافي ربح '+month,egp(p.netProfit))+(p.warnings||[]).map(msg).join('')+link('/expenses','افتح المصاريف والتقارير'));return;
    }
    if (request.kind==='design') {
      if (!currentOrder) {show(msg('افتح أمر الشغل اللي عايز تصممه، وبعدها قول «ساعدني في التصميم».')+link('/orders','افتح أوامر الشغل'));return;}
      const path=`/order/${encodeURIComponent(currentOrder.id)}/design/guide`;
      show(msg('نبدأ من شاشة التصميم: هنختار الوحدة، ونراجع مقاسها ولونها، وبعدها الحشو والمقبض لو متسجلين.')+link(path,'افتح التصميم'));return;
    }
    if (request.kind==='help' && /^(ازاي|طريقه|فين|ليه)( |$)/.test(request.query)) {
      const buyerInvoice=state.invoices.find(i=>i.id===hash.match(/^#\/invoice\/([^/]+)/)?.[1]);
      const map={start:['/settings','افتح الإعدادات'],orders:['/orders','افتح أوامر الشغل'],stock:['/stock','افتح المخزون'],
        money:['/invoices','افتح الفواتير'],reports:['/reports','افتح التقارير'],customers:['/customer/new','افتح عميل جديد'],
        returns:[supplierId?`/return/purchase/${encodeURIComponent(supplierId)}`:buyerInvoice?`/return/sale/${encodeURIComponent(buyerInvoice.id)}`:'/invoices','افتح شاشة المرتجع أو الفواتير'],
        cut:[currentOrder?`/order/${encodeURIComponent(currentOrder.id)}/cut`:'/orders','افتح قايمة القص أو أوامر الشغل'],
        design:[currentOrder?`/order/${encodeURIComponent(currentOrder.id)}/design`:'/orders','افتح التصميم أو أوامر الشغل'],safety:['/settings','افتح الإعدادات']};
      const query=request.query.replace(/^(ازاي|طريقه|فين|ليه) ?/,'').replace(/^(اعمل|اروح|افتح) ?/,'');
      const matches=ask(query,guidesWithVideos(state.settings),{limit:4,steps:2}).filter(r=>map[r.key]&&canAccess(session.role,map[r.key][0]));
      if (matches.length && (matches[0].score>=3 || matches.length===1)) {
        const best=matches[0];show(`<h3>${esc(best.name)}</h3>`+best.steps.map(msg).join('')+link(...map[best.key]));return;
      }
    }
    show(msg('مفهمتش الطلب ده. ماعملتش أي تغيير.')+link('/help','افتح المساعدة')+link('/orders','افتح أوامر الشغل')+link('/stock','افتح المخزون والمشتريات'));
  }
  $('#askWorkshopForm',dialog).onsubmit=e=>{e.preventDefault();if(valid()) answer(requestIntent(q.value));};
  dialog.showModal();
}

// ===== المساعدة =====
// أرقام المساعد: بتتحسب بنفس دوال الشاشات، وكل رقم جنبه الشاشة اللي جاي منها
function workshopFacts() {
  const S = state.settings;
  const bal = stockBalances(stockDocs());
  const barsLeft = bal.reduce((a, r) => a + (Number(r.barsLeft) || 0), 0);
  const led = treasuryLedger(S, treasuryDocs());
  const openOrders = (state.orders || []).filter((o) => o.status !== 'done').length;
  let receivables = 0;
  for (const c of state.customers || []) {
    const net = customerNet(c);
    receivables += Number(net.outstanding) || 0;
  }
  return {
    stockBars: { value: barsLeft, source: 'شاشة المخزون والمشتريات — من التوريد والصرف والتسويات' },
    openOrders: { value: openOrders, source: 'شاشة أوامر الشغل' },
    receivables: { value: Math.round(receivables * 100) / 100, source: 'شاشة العملاء وأعمار الديون — من الفواتير والمدفوعات' },
    // المستحق للموردين كان ناقص، فالسؤال «عليا كام للموردين» كان بيرد «مش لاقي»
    payables: {
      value: Math.round((state.suppliers || []).reduce((a, x) => a + Math.max(0, Number(supplierBalanceOf(x)) || 0), 0) * 100) / 100,
      source: 'شاشة الموردين — من المشتريات والمدفوعات والمرتجعات'
    },
    // رصيد الخزنة في المساعد لازم يشمل البنك زي اسم المصدر
    cash: { value: Math.round(((Number(led.cash) || 0) + (Number(led.bank) || 0)) * 100) / 100, source: 'شاشة الخزنة والبنك — من المستندات' },
  };
}

function viewHelp() {
  setHeader(t('help.title'), '#/');
  const guides = guidesWithVideos(state.settings);
  view().innerHTML = `
    <div class="card">
      <h2>${t('asst.title')}</h2>
      <p class="muted" style="margin:0 0 8px">${t('asst.sub')}</p>
      <input id="asstQ" placeholder="${t('asst.placeholder')}" value="${esc(state.asstQuery || '')}">
      <div id="asstOut" style="margin-top:8px"></div>
    </div>
    <div class="card">
      <h2>${t('help.title')}</h2>
      <p class="muted">${t('help.sub')}</p>
    </div>
    ${guides.map((g) => `<div class="card" data-guide="${esc(g.key)}">
      <h2>${esc(g.name)}</h2>
      ${g.steps.map((s, i) => `<div class="sum"><span>${esc(i + 1)}. ${esc(s)}</span></div>`).join('')}
      ${g.video ? `<a class="btn block" href="${esc(g.video)}" target="_blank" rel="noopener" style="margin-top:8px">شوف الفيديو</a>`
        : `<div class="row" style="margin-top:8px"><div style="flex:1"><input data-vid="${esc(g.key)}" placeholder="رابط فيديو يوتيوب (اختياري)"></div>
           <button class="btn" data-savevid="${esc(g.key)}">حفظ</button></div>`}
    </div>`).join('')}
    <div style="height:12px"></div>`;
  const root = view();
  const qIn = root.querySelector('#asstQ');
  const paint = () => {
    const box = root.querySelector('#asstOut');
    if (!box) return;
    const q = String(state.asstQuery || '').trim();
    if (!q) {
      box.innerHTML = SUGGESTIONS.map((x) => `<button class="btn block" data-ask="${esc(x)}" style="margin-bottom:6px;text-align:start">${esc(x)}</button>`).join('');
      box.querySelectorAll('[data-ask]').forEach((b) => { b.onclick = () => { state.asstQuery = b.dataset.ask; if (qIn) qIn.value = state.asstQuery; paint(); }; });
      return;
    }
    const data = dataAnswer(q, workshopFacts(), { format: (n) => egp(n) });
    const dataHtml = data ? `<div style="border:1px solid #cfe0dc;background:#f4faf8;border-radius:10px;padding:8px;margin-bottom:8px">
      <div style="font-weight:700">${esc(data.label)}</div>
      <div style="font-size:20px;font-weight:800;margin:2px 0">${data.value == null ? esc(t('asst.noNumber')) : esc(data.money ? egp(data.value) : arDigits(data.value) + (data.unit === 'bars' ? ' ' + t('asst.bars') : data.unit === 'order' ? ' ' + t('asst.orders') : ''))}</div>
      <div class="muted" style="font-size:11px">${esc(data.value == null ? data.text : t('asst.source', { s: data.source }))}</div>
    </div>` : '';
    const hits = ask(q, guides);
    if (!hits.length) { box.innerHTML = dataHtml + `<div class="empty">${t('asst.noMatch')}</div>`; return; }
    box.innerHTML = dataHtml + hits.map((h) => `<div style="border-top:1px solid #e6eceb;padding:8px 0">
      <div class="name" style="font-weight:700">${esc(h.name)}</div>
      ${h.steps.map((st) => `<div class="sub" style="font-size:12px;margin-top:2px">• ${esc(st)}</div>`).join('')}
      <a class="btn" href="#" data-goto="${esc(h.key)}" style="margin-top:6px">${t('asst.open')}</a>
    </div>`).join('');
    box.querySelectorAll('[data-goto]').forEach((b) => {
      b.onclick = (e) => {
        e.preventDefault();
        const card = root.querySelector(`[data-guide="${b.dataset.goto}"]`);
        if (card) card.scrollIntoView({ block: 'start' });
      };
    });
  };
  if (qIn) {
    qIn.addEventListener('input', () => { state.asstQuery = qIn.value; paint(); });
  }
  paint();
  root.querySelectorAll('[data-savevid]').forEach((b) => {
    b.onclick = async () => {
      const key = b.dataset.savevid;
      const inp = root.querySelector(`[data-vid="${key}"]`);
      state.settings = setVideo(state.settings, key, inp ? inp.value : '');
      await saveWorkshop();
      await db.saveSettings(state.settings);
      toast('اتحفظ');
      viewHelp();
    };
  });
}
// ===== أنظمة قطاعات من الكتالوج (مش مضافة لسه) =====
function newProfilesCard() {
  const pend = pendingProfiles(state.settings);
  if (!pend.length) return '';
  return `<div class="card" id="newProfCard">
    <h2>أنظمة السوق اللي لسه مش مضافة</h2>
    <p class="muted">الأنظمة دي بيطلبها السوق. اللي له جدول منشور بيتضاف بأرقامه ومصدره، واللي مفيش له جدول بيتضاف كاسم وخامة بس — من غير أي رقم مخترع.</p>
    ${pend.map((p) => `<div class="sum" style="align-items:flex-start">
      <span>${esc(p.name)}<br><span class="muted" style="font-size:12px">${esc(p.sourceLabel)}${p.sourceUrl ? ' · <a href="' + esc(p.sourceUrl) + '" target="_blank" rel="noopener">الدليل</a>' : ''}</span>
        ${p.basisNote ? `<br><span class="muted" style="font-size:12px">${esc(p.basisNote)}</span>` : ''}</span>
      <button class="btn" data-addp="${esc(p.key)}">أضف</button>
    </div>`).join('')}
  </div>`;
}

function bindNewProfiles() {
  const root = view();
  const card = root.querySelector('#newProfCard');
  if (!card) return;
  root.querySelectorAll('[data-addp]').forEach((b) => {
    b.onclick = async () => {
      const entry = pendingProfiles(state.settings).find((p) => p.key === b.dataset.addp);
      if (!entry) return;
      const warn = profileAddWarning(entry);
      if (warn && !await confirmSheet(`${warn}\n\nنضيف النظام؟`)) return;
      state.settings = addProfile(state.settings, entry);
      await saveWorkshop();
      await db.saveSettings(state.settings);
      toast('النظام اتضاف');
      viewProfiles();
    };
  });
}
// ===== الإنتاج: وعد، مراحل، بنشات، وتقرير اللي هيتأخر =====
function viewProduction() {
  setHeader('الإنتاج', '#/shop');
  const S = state.settings;
  const orders = state.orders || [];
  const benches = (S.benches && S.benches.length ? S.benches : [{ id: 'b1', name: 'بنش ١', perDay: 2 }]);
  const plan = benchPlan(orders, benches, { today: todayISO() });
  const risk = deliveryRisk(orders, plan, { today: todayISO() });
  const open = openForProduction(orders);
  view().innerHTML = `
    <div class="card">
      <h2>حالة الإنتاج</h2>
      <div class="sum"><span>أوامر مفتوحة</span><b>${esc(risk.totals.all - risk.totals.done)}</b></div>
      <div class="sum"><span>متأخر</span><b style="color:var(--accent)">${esc(risk.totals.late)}</b></div>
      <div class="sum"><span>في الخطر</span><span>${esc(risk.totals.atRisk)}</span></div>
      <div class="sum"><span>مظبوط</span><span>${esc(risk.totals.onTrack)}</span></div>
      <div class="sum"><span>من غير وعد</span><span>${esc(risk.totals.noDue)}</span></div>
      <p class="muted" style="font-size:12px">الوعد = التاريخ اللي وعدت بيه العميل. «في الخطر» يعني الخطة بتحسب إن الأمر هيخلص بعد الوعد.</p>
    </div>
    ${risk.late.length ? `<div class="card" style="border:1px solid #e0b4b4">
      <h2>فات وعده (${risk.late.length})</h2>
      ${risk.late.map((r) => `<div class="sum"><span>${esc(r.label)}${r.customer ? ' · ' + esc(r.customer) : ''}</span><span>وعد ${esc(arDate(r.dueDate))} · ${esc(r.doneCount)} من ٤ مراحل</span></div>`).join('')}
    </div>` : ''}
    <div class="card">
      <h2>خطة البنشات</h2>
      <p class="muted">الترتيب بالأقرب وعد. الطاقة اليومية لكل بنش رقم في الإعدادات.</p>
      ${plan.days.length ? plan.days.map((d) => `<div style="border-top:1px solid #e6eceb;padding:6px 0">
        <div class="sum"><span><b>${esc(arDate(d.date))}</b></span><span>${d.items.length} أمر</span></div>
        ${d.items.map((it) => `<div class="sum" style="font-size:13px"><span>${esc(it.label)} · ${esc((benches.find((b) => b.id === it.bench) || {}).name || it.bench)}</span><span>${it.dueDate ? 'وعد ' + esc(arDate(it.dueDate)) : 'من غير وعد'}</span></div>`).join('')}
      </div>`).join('') : '<p class="muted">مفيش أوامر مفتوحة.</p>'}
    </div>
    <div class="list">
      ${open.length ? open.map((o) => {
        const p = productionOf(o);
        const r = risk.rows.find((x) => x.orderId === o.id) || {};
        return `<div class="item">
          <div class="grow"><div class="name">${esc(o.label || o.id)}${o.customer && o.customer.name ? ' · ' + esc(o.customer.name) : ''}</div>
            <div class="sub">${esc(RISK_LABEL[r.state] || '')}${p.dueDate ? ' · وعد ' + esc(arDate(p.dueDate)) : ''} · ${t('prod.steps', { done: arDigits(p.doneCount), total: arDigits(4) })}</div>
            <div class="row" style="margin-top:6px">
              <div style="flex:1">${dmyField('dmyescoid16', esc(p.dueDate || ''), { target: '#dmyescoid16' })}<input id="dmyescoid16" type="hidden" data-due="${esc(o.id)}" value="${esc(p.dueDate || '')}"></div>
              <div style="flex:1"><select data-bench="${esc(o.id)}"><option value="">بنش</option>
                ${benches.map((b) => `<option value="${esc(b.id)}" ${p.bench === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>
              <button class="btn" data-save="${esc(o.id)}">حفظ</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${p.nextStage ? `<button class="btn" data-stage="${esc(o.id)}|${esc(p.nextStage)}">خلص ${esc(prodStageName(p.nextStage))}</button>` : ''}
            ${PROD_STAGES.map((s) => `<span class="muted" style="font-size:11px">${esc(s.name)}: ${p.stages[s.key] ? '✓' : '—'}</span>`).join('')}
          </div>
        </div>`;
      }).join('') : '<div class="empty">مفيش أوامر مفتوحة.</div>'}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  const saveOrder = async (next) => {
    await db.put('orders', next);
    state.orders = state.orders.map((x) => (x.id === next.id ? next : x));
  };
  root.querySelectorAll('[data-save]').forEach((b) => {
    b.onclick = async () => {
      const id = b.dataset.save;
      const o = state.orders.find((x) => x.id === id);
      if (!o) return;
      const due = root.querySelector(`[data-due="${id}"]`).value;
      const bench = root.querySelector(`[data-bench="${id}"]`).value;
      await saveOrder(setBench(setDueDate(o, due), bench));
      toast('اتحفظ');
      viewProduction();
    };
  });
  root.querySelectorAll('[data-stage]').forEach((b) => {
    b.onclick = async () => {
      const [id, stage] = b.dataset.stage.split('|');
      const o = state.orders.find((x) => x.id === id);
      if (!o) return;
      await saveOrder(markStage(o, stage, { at: todayISO() }));
      toast(`${prodStageName(stage)} خلص`);
      viewProduction();
    };
  });
}
// ===== البنش: مسح الباركود =====
function viewBench() {
  setHeader('البنش', '#/shop');
  const orders = openForProduction(state.orders || []);
  const board = benchBoard(orders, state.scans || [], { today: todayISO() });
  const camOk = typeof window !== 'undefined' && 'BarcodeDetector' in window;
  view().innerHTML = `
    <div class="card">
      <h2>امسح كود الوحدة</h2>
      <p class="muted">الكود على ملصق الوحدة. المسح بيسجل إن المرحلة اللي بعد آخر مسحة خلصت. لو مفيش كاميرا، اكتب الكود بإيدك أو استخدم سكانر USB (بيكتب ويدوس Enter).</p>
      <div class="row">
        <div style="flex:2"><input id="scanIn" placeholder="ABC12345-01" autocomplete="off"></div>
        <div style="flex:1"><select id="scanStage">
          <option value="">المرحلة اللي بعد الأخيرة</option>
          ${BENCH_STAGES.map((s) => `<option value="${esc(s)}">${esc(prodStageName(s))}</option>`).join('')}
        </select></div>
      </div>
      <button class="btn primary block" id="scanGo" style="margin-top:8px">سجّل المسحة</button>
      ${camOk ? '<button class="btn block" id="scanCam" style="margin-top:8px">افتح الكاميرا وامسح</button><div id="camBox" style="margin-top:8px"></div>' : '<p class="muted" style="font-size:12px">المتصفح ده مش بيدعم قراءة الباركود بالكاميرا — استخدم سكانر أو اكتب الكود.</p>'}
      <div class="muted" id="scanOut" style="margin-top:8px"></div>
    </div>
    <div class="card">
      <h2>النهاردة</h2>
      <div class="sum"><span>مسحات</span><b>${esc(board.totals.scansToday)}</b></div>
      ${(() => {
        const rows = BENCH_STAGES.map((s) => ({ s, n: Number(board.totals.byStage[s] || 0) }));
        const live = rows.filter((r) => r.n > 0);
        if (!live.length) return '<p class="muted">مفيش مسحات النهاردة — أول مسحة بتبدأ العد.</p>';
        return live.map((r) => `<div class="sum"><span>${esc(prodStageName(r.s))}</span><span>${esc(r.n)}</span></div>`).join('');
      })()}
    </div>
    <div class="card">
      <h2>آخر المسحات</h2>
      ${board.recent.length ? board.recent.map((s) => `<div class="sum"><span>${esc(String(s.at).slice(11, 16))} · ${esc(s.orderLabel || s.orderId)}${s.unit ? ' · وحدة ' + esc(s.unit) : ''}</span><span>${esc(prodStageName(s.stage))}</span></div>`).join('') : '<p class="muted">مفيش مسحات لسه.</p>'}
    </div>
    <div class="list">
      ${board.open.length ? board.open.map((r) => `<div class="item">
        <div class="grow"><div class="name">${esc(r.label)}${r.customer ? ' · ' + esc(r.customer) : ''}</div>
          <div class="sub">${BENCH_STAGES.map((s) => `${esc(prodStageName(s))}: ${r.stages[s] ? '✓' : '—'}`).join(' · ')}</div></div>
        ${r.nextStage ? `<span class="muted" style="font-size:12px">بعدها: ${esc(prodStageName(r.nextStage))}</span>` : ''}
      </div>`).join('') : '<div class="empty">مفيش أوامر مفتوحة.</div>'}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  const doScan = async (raw) => {
    const parsed = parseScan(raw, state.orders || []);
    const out = root.querySelector('#scanOut');
    if (!parsed.ok) { if (out) out.textContent = parsed.reason; return; }
    const chosen = root.querySelector('#scanStage').value;
    const stage = chosen || nextStageFor(parsed.orderId, state.scans || []) || 'cut';
    const rec = scanRecord(parsed, stage, { at: new Date().toISOString(), workshopId: wid() });
    await db.put('scans', rec);
    state.scans = [...(state.scans || []), rec];
    const o = (state.orders || []).find((x) => x.id === parsed.orderId);
    if (o) {
      const next = markStage(o, stage, { at: todayISO() });
      await db.put('orders', next);
      state.orders = state.orders.map((x) => (x.id === next.id ? next : x));
    }
    toast(`${parsed.orderLabel} · ${prodStageName(stage)} خلص`);
    viewBench();
  };
  const go = root.querySelector('#scanGo');
  go.onclick = () => {
    const v = root.querySelector('#scanIn').value;
    if (!v) { toast('امسح أو اكتب الكود'); return; }
    doScan(v);
  };
  const inp = root.querySelector('#scanIn');
  inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); doScan(inp.value); } };
  setTimeout(() => inp.focus(), 50);
  const cam = root.querySelector('#scanCam');
  if (cam) cam.onclick = async () => {
    const box = root.querySelector('#camBox');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const video = document.createElement('video');
      video.autoplay = true;
      video.playsInline = true;
      video.style.width = '100%';
      video.srcObject = stream;
      box.innerHTML = '';
      box.appendChild(video);
      const detector = new window.BarcodeDetector();
      const tick = async () => {
        try {
          const codes = await detector.detect(video);
          if (codes && codes.length) {
            stream.getTracks().forEach((t) => t.stop());
            doScan(codes[0].rawValue);
            return;
          }
        } catch (e) { void e; }
        setTimeout(tick, 400);
      };
      video.onloadeddata = () => tick();
    } catch (err) {
      box.textContent = 'الكاميرا مش متاحة: ' + err.message;
    }
  };
}
// ===== الريميك =====
function viewRemakes() {
  setHeader('الريميك', '#/shop');
  const list = state.remakes || [];
  const from = state.remakeFrom || '';
  const to = state.remakeTo || '';
  const rep = remakeReport(list, { from: from || undefined, to: to || undefined });
  const orders = state.orders || [];
  const draft = state.remakeDraft || (state.remakeDraft = { orderId: '', lines: [] });
  const reasons = remakeReasons(state.settings);
  view().innerHTML = `
    <div class="card">
      <h2>الريميك</h2>
      <p class="muted">قطعة تالفة بتتعاد وبتتحسب على أمرها. التكلفة على البنود، واللي مش متسجل بيقول «مش متسجل» مش صفر.</p>
      <div class="row">
        <div style="flex:1"><label>من</label>${dmyField('rmFrom', esc(from), { target: '#rmFrom' })}<input id="rmFrom" type="hidden" value="${esc(from)}"></div>
        <div style="flex:1"><label>إلى</label>${dmyField('rmTo', esc(to), { target: '#rmTo' })}<input id="rmTo" type="hidden" value="${esc(to)}"></div>
      </div>
      <div class="sum"><span>مستندات</span><b>${esc(rep.documents)}</b></div>
      <div class="sum"><span>قطع</span><span>${esc(rep.totals.pieces)}</span></div>
      <div class="sum"><span>التكلفة</span><b>${rep.totals.cost == null ? 'مش معروفة' : egp(rep.totals.cost)}</b></div>
      ${rep.totals.missing ? `<p class="muted">${esc(rep.totals.missing)} بند من غير تكلفة مسجلة${rep.totals.unknownDocuments ? ` في ${arDigits(rep.totals.unknownDocuments)} مستند` : ''} — الإجمالي مش معروف (المعروف ${egp(rep.totals.knownCost)}).</p>` : ''}
    </div>
    ${rep.byReason.length ? `<div class="card">
      <h2>السبب بياكل كام</h2>
      ${rep.byReason.map((r) => `<div class="sum"><span>${esc(r.reason)}</span><span>${r.cost == null ? 'مش معروفة' : egp(r.cost)}</span></div>`).join('')}
    </div>` : ''}
    <div class="card">
      <h2>ريميك جديد</h2>
      <div class="field"><label>أمر الشغل</label><select id="rmOrder">
        <option value="">— اختار أمر —</option>
        ${orders.slice(0, 60).map((o) => `<option value="${esc(o.id)}" ${draft.orderId === o.id ? 'selected' : ''}>${esc(o.label || o.id)}${o.customer && o.customer.name ? ' · ' + esc(o.customer.name) : ''}</option>`).join('')}
      </select></div>
      <div class="row">
        <div style="flex:2"><label>القطعة</label><input id="rmName" placeholder="درفة شباك"></div>
        <div style="width:80px"><label>عرض</label><input id="rmW" type="text" inputmode="decimal"></div>
        <div style="width:80px"><label>ارتفاع</label><input id="rmH" type="text" inputmode="decimal"></div>
      </div>
      <div class="row">
        <div style="width:80px"><label>عدد</label><input id="rmQty" type="text" inputmode="decimal" inputmode="numeric" value="1"></div>
        <div style="flex:1"><label>السبب</label><select id="rmReason">${reasons.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join('')}</select></div>
        <div style="width:110px"><label>التكلفة</label><input id="rmCost" type="text" inputmode="decimal"></div>
      </div>
      <button class="btn block" id="rmAdd" style="margin-top:8px">+ أضف بند</button>
      ${draft.lines.length ? `<div style="margin-top:8px">${draft.lines.map((l) => `<div class="sum"><span>${esc(l.name)} · ${esc(l.reason)}</span><span>${esc(l.qty)}${l.cost != null ? ' · ' + egp(l.cost) : ' · مش متسجل'}</span></div>`).join('')}</div>` : ''}
      <button class="btn primary block" id="rmSave" style="margin-top:8px" ${draft.lines.length && draft.orderId ? '' : 'disabled'}>احفظ الريميك</button>
    </div>
    <div class="list">
      ${rep.rows.length ? rep.rows.map((r) => {
        const c = remakeCost(r);
        const o = orders.find((x) => x.id === r.orderId);
        return `<div class="item"><div class="grow">
          <div class="name">${esc((o && (o.label || o.id)) || r.orderId || '—')}${o && o.customer && o.customer.name ? ' · ' + esc(o.customer.name) : ''}</div>
          <div class="sub">${esc(arDate(r.date))} · ${esc(c.pieces)} قطعة · ${c.total != null ? egp(c.total) : 'التكلفة مش متسجلة'}</div>
          <div class="sub" style="font-size:12px">${(r.lines || []).map((l) => esc(l.name) + ' (' + esc(l.reason) + ')').join(' · ')}</div>
        </div></div>`;
      }).join('') : '<div class="empty">مفيش ريميك مسجل.</div>'}
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#rmFrom').onchange = (e) => { state.remakeFrom = e.target.value; viewRemakes(); };
  root.querySelector('#rmTo').onchange = (e) => { state.remakeTo = e.target.value; viewRemakes(); };
  root.querySelector('#rmOrder').onchange = (e) => { draft.orderId = e.target.value; };
  root.querySelector('#rmAdd').onclick = () => {
    const name = root.querySelector('#rmName').value.trim();
    if (!name) { toast('اكتب اسم القطعة'); return; }
    draft.lines = [...draft.lines, {
      name,
      wCm: root.querySelector('#rmW').value,
      hCm: root.querySelector('#rmH').value,
      qty: num(root.querySelector('#rmQty').value) || 1,
      reason: root.querySelector('#rmReason').value,
      cost: root.querySelector('#rmCost').value
    }];
    viewRemakes();
  };
  const save = root.querySelector('#rmSave');
  if (save) save.onclick = async () => {
    const rec = remakeRecord({ orderId: draft.orderId, date: todayISO(), lines: draft.lines });
    rec.workshopId = wid();
    await db.put('remakes', rec);
    state.remakes = [...(state.remakes || []), rec];
    state.remakeDraft = null;
    toast('الريميك اتسجل');
    viewRemakes();
  };
}
// ===== المندوبين والعمولات =====
function viewReps() {
  setHeader('المندوبين والعمولات', '#/shop');
  const S = state.settings;
  const reps = repsOf(S);
  const from = state.repFrom || '';
  const to = state.repTo || '';
  const rep = commissionReport(state.payments || [], S, { from: from || undefined, to: to || undefined });
  view().innerHTML = `
    <div class="card">
      <h2>العمولات</h2>
      <p class="muted">العمولة على المحصّل مش على الفاتورة: الفلوس اللي دخلت هي اللي بتستحق عمولة.</p>
      <div class="row">
        <div style="flex:1"><label>من</label>${dmyField('rpFrom', esc(from), { target: '#rpFrom' })}<input id="rpFrom" type="hidden" value="${esc(from)}"></div>
        <div style="flex:1"><label>إلى</label>${dmyField('rpTo', esc(to), { target: '#rpTo' })}<input id="rpTo" type="hidden" value="${esc(to)}"></div>
      </div>
      <div class="sum"><span>محصّل</span><b>${egp(rep.totals.collected)}</b></div>
      <div class="sum"><span>عمولات</span><b>${rep.totals.commission == null ? 'مش معروفة' : egp(rep.totals.commission)}</b></div>
      <div class="sum"><span>دفعات مش منسوبة</span><span>${esc(rep.totals.unassignedPayments)} · ${egp(rep.totals.unassignedAmount)}</span></div>
    </div>
    <div class="list">
      ${rep.rows.length ? rep.rows.map((r) => `<div class="item">
        <div class="grow"><div class="name">${esc(r.repName)}</div>
          <div class="sub">${esc(r.ratePct)}٪${r.flat ? ' + ' + egp(r.flat) : ''} · ${esc(r.payments)} دفعة · محصّل ${egp(r.collected)}</div></div>
        <div class="amt">${r.commission == null ? 'مش معروفة' : egp(r.commission)}</div>
      </div>`).join('') : '<div class="empty">مفيش مندوبين مسجلين.</div>'}
    </div>
    <div class="card">
      <h2>مندوب جديد</h2>
      <div class="row">
        <div style="flex:2"><label>الاسم</label><input id="rpName" placeholder="مثال: منى"></div>
        <div style="width:90px"><label>النسبة ٪</label><input id="rpPct" type="text" inputmode="decimal" value=""></div>
        <div style="width:100px"><label>ثابت</label><input id="rpFlat" type="text" inputmode="decimal" value=""></div>
      </div>
      <button class="btn primary block" id="rpAdd" style="margin-top:8px">+ أضف</button>
    </div>
    ${rep.unassigned.length ? `<div class="card">
      <h2>دفعات مش منسوبة (${rep.unassigned.length})</h2>
      ${rep.unassigned.slice(0, 20).map((p) => `<div style="border-top:1px solid #e6eceb;padding:6px 0">
        <div class="sum"><span>${esc(String(p.date).slice(0, 10))} · ${esc(p.method || '')}</span><b>${egp(p.amount)}</b></div>
        <div class="row" style="margin-top:4px"><div style="flex:1"><select data-pr="${esc(p.id)}">
          <option value="">اختار مندوب</option>
          ${reps.map((r) => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('')}
        </select></div><button class="btn" data-pl="${esc(p.id)}">انسب</button></div>
      </div>`).join('')}
    </div>` : ''}
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#rpFrom').onchange = (e) => { state.repFrom = e.target.value; viewReps(); };
  root.querySelector('#rpTo').onchange = (e) => { state.repTo = e.target.value; viewReps(); };
  root.querySelector('#rpAdd').onclick = async () => {
    const name = root.querySelector('#rpName').value.trim();
    if (!name) { toast('اكتب اسم المندوب'); return; }
    const rec = repRecord({ name, ratePct: root.querySelector('#rpPct').value, flat: root.querySelector('#rpFlat').value });
    state.settings.reps = [...repsOf(state.settings), rec];
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast('المندوب اتضاف');
    viewReps();
  };
  root.querySelectorAll('[data-pl]').forEach((b) => {
    b.onclick = async () => {
      const id = b.dataset.pl;
      const sel = root.querySelector(`[data-pr="${id}"]`);
      const repId = sel && sel.value;
      if (!repId) { toast('اختار مندوب'); return; }
      const pay = (state.payments || []).find((p) => p.id === id);
      if (!pay) return;
      const next = assignRep(pay, repId);
      await db.put('payments', next);
      state.payments = state.payments.map((p) => (p.id === next.id ? next : p));
      toast('الدفعة اتنسبت');
      viewReps();
    };
  });
}
// ===== مقارنة البدائل =====
function viewAlternatives(orderId) {
  const order = (state.orders || []).find((o) => o.id === orderId);
  if (!order) { toast('الأمر مش موجود'); location.hash = '#/orders'; return; }
  const S = state.settings;
  const draft = applyColourPrices(draftFromOrder(order), S);
  let baseComputed = null;
  try { baseComputed = computeOrder(draft, S); } catch (e) { baseComputed = {}; }
  const unitType = (order.units && order.units[0] && order.units[0].type) || null;
  const profiles = alternativeProfiles(S, unitType);
  const bal = stockBalances(stockDocs());
  const colours = alternativeColours(S, bal.map((b) => b.color));
  const chosen = state.altPick || (state.altPick = { profileSystem: '', colour: '' });
  const withAlt = (opt) => {
    const d = JSON.parse(JSON.stringify(draft));
    d.units = (d.units || []).map((u) => ({
      ...u,
      profileSystem: opt.profileSystem || u.profileSystem,
      color: opt.colour || u.color
    }));
    return computeOrder(applyColourPrices(d, S), S);
  };
  const options = [];
  if (chosen.profileSystem || chosen.colour) {
    options.push({ profileSystem: chosen.profileSystem, colour: chosen.colour });
  }
  const table = alternativesTable(baseComputed, options, withAlt);
  setHeader('مقارنة البدائل', `#/order/${orderId}`);
  view().innerHTML = `
    <div class="card">
      <h2>نفس الأمر بقطاع أو لون تاني</h2>
      <p class="muted">الحساب بنفس محرك الأمر — مفيش حساب موازي. الأرخص للعميل مش دايمًا أعلى ربح للورشة، والجدول بيوريك الاتنين.</p>
      <div class="row">
        <div style="flex:1.4"><label>القطاع</label><select id="altPs">
          <option value="">زي ما هو</option>
          ${profiles.map((p) => `<option value="${esc(p.key)}" ${chosen.profileSystem === p.key ? 'selected' : ''}>${esc(p.name)}${p.vendor ? ' · ' + esc(p.vendor) : ''}</option>`).join('')}
        </select></div>
        <div style="flex:1"><label>اللون</label><select id="altColor">
          <option value="">زي ما هو</option>
          ${colours.map((c) => `<option value="${esc(c)}" ${chosen.colour === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select></div>
      </div>
      <button class="btn primary block" id="altGo" style="margin-top:8px">احسب البديل</button>
    </div>
    <div class="card">
      <h2>المقارنة</h2>
      ${table.rows.map((r, i) => `<div style="border-top:1px solid #e6eceb;padding:8px 0">
        <div class="sum"><span><b>${esc(r.label)}</b></span><span>${r.sale != null ? egp(r.sale) : 'السعر مش متسجل'}${r.perM2 != null ? ` · ${egp(r.perM2)}/م²` : ''}</span></div>
        <div class="sum" style="font-size:13px"><span>التكلفة ${r.cost != null ? egp(r.cost) : 'مش متسجلة'} · الربح ${r.profit != null ? egp(r.profit) : 'مش معروف'}</span>
          <span>${i === 0 ? '' : `${r.saleDelta != null ? 'فرق السعر ' + egp(r.saleDelta) : ''} ${r.profitDelta != null ? ' · فرق الربح ' + egp(r.profitDelta) : ''}`}</span></div>
        ${r.failed ? '<div class="muted" style="font-size:12px">الحساب ما كملش (بيانات ناقصة)</div>' : ''}
      </div>`).join('')}
      ${table.bestProfit ? `<p class="muted">أعلى ربح: ${esc(table.bestProfit.label)} · ${table.bestProfit.profit != null ? egp(table.bestProfit.profit) : '—'}</p>` : ''}
      ${table.cheapest ? `<p class="muted">أرخص للعميل: ${esc(table.cheapest.label)} · ${table.cheapest.sale != null ? egp(table.cheapest.sale) : '—'}</p>` : ''}
    </div>
    ${options.length && table.rows[1] && !table.rows[1].failed ? `<button class="btn block" id="altUse">استخدم البديل على الأمر</button>` : ''}
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#altPs').onchange = (e) => { chosen.profileSystem = e.target.value; };
  root.querySelector('#altColor').onchange = (e) => { chosen.colour = e.target.value; };
  root.querySelector('#altGo').onclick = () => { viewAlternatives(orderId); };
  const use = root.querySelector('#altUse');
  if (use) use.onclick = async () => {
    if (!await confirmSheet('هيتغير القطاع/اللون على كل وحدات الأمر. نكمل؟')) return;
    const next = {
      ...order,
      units: (order.units || []).map((u) => ({
        ...u,
        profileSystem: chosen.profileSystem || u.profileSystem,
        color: chosen.colour || u.color
      }))
    };
    await db.put('orders', next);
    state.orders = state.orders.map((x) => (x.id === next.id ? next : x));
    toast('الأمر اتحدّث بالبديل');
    location.hash = `#/order/${orderId}`;
  };
}
// ===== استيراد من Excel/CSV =====
function viewImport() {
  setHeader('استيراد من Excel', '#/settings');
  const st = state.importState || (state.importState = { text: '', kind: 'customers', preview: null, result: null, report: null });
  view().innerHTML = `
    <div class="card">
      <h2>استيراد</h2>
      <p class="muted">صدّر من Excel ملف CSV (UTF-8) وحطه هنا، أو الزق المحتوى. البرنامج بيعرض معاينة الأول، وما بيكتبش حاجة غير لما تدوس «استورد».</p>
      <div class="field"><label>نوع البيانات</label><select id="imKind">
        <option value="customers" ${st.kind === 'customers' ? 'selected' : ''}>عملاء</option>
        <option value="items" ${st.kind === 'items' ? 'selected' : ''}>أصناف (إكسسوارات/زجاج)</option>
      </select></div>
      <div class="field"><label>ملف CSV</label><input id="imFile" type="file" accept=".csv,text/csv"></div>
      <div class="field"><label>أو الزق المحتوى</label><textarea id="imText" rows="6" placeholder="الاسم,التليفون,الرصيد">${esc(st.text || '')}</textarea></div>
      <button class="btn primary block" id="imPreview" style="margin-top:8px">معاينة</button>
    </div>
    ${st.preview ? `<div class="card">
      <h2>معاينة (${esc(st.preview.count)} سطر)</h2>
      <div class="sum"><span>الأعمدة اللي اتعرّفت</span><span>${esc(Object.keys(st.preview.columns).join(' · ') || 'مفيش')}</span></div>
      ${st.preview.missing && st.preview.missing.length ? `<p class="muted" style="color:var(--accent)">ناقص: ${esc(st.preview.missing.join(' · '))}</p>` : ''}
      <div style="overflow:auto"><table style="width:100%;font-size:12px">
        <tr>${(st.preview.header || []).map((h) => `<th style="text-align:right;padding:4px;border-bottom:1px solid #ddd">${esc(h)}</th>`).join('')}</tr>
        ${(st.preview.rows || []).slice(0, 6).map((r) => `<tr>${r.map((c) => `<td style="padding:4px;border-bottom:1px solid #eee">${esc(c)}</td>`).join('')}</tr>`).join('')}
      </table></div>
      ${st.preview.missing && st.preview.missing.length ? '' : '<button class="btn primary block" id="imGo" style="margin-top:10px">استورد</button>'}
    </div>` : ''}
    ${st.report ? `<div class="card">
      <h2>تقرير المطابقة</h2>
      <div class="sum"><span>اتضاف</span><b>${esc(st.report.added)}</b></div>
      <div class="sum"><span>اتحدّث</span><span>${esc(st.report.updated)}</span></div>
      <div class="sum"><span>اتخطى</span><span>${esc(st.report.skipped)}</span></div>
      <div class="sum"><span>العدد قبل → بعد</span><span>${esc(st.report.beforeCount)} → ${esc(st.report.afterCount)}</span></div>
      ${st.kind === 'items' ? '' : `<div class="sum"><span>إجمالي الأرصدة المستوردة</span><span>${egp(st.report.importedTotal)}</span></div>`}
      ${(st.report.errors || []).length ? `<p class="note" style="color:var(--accent,#b03030);margin:8px 4px 0">${esc(st.report.errors.slice(0, 8).join(' · '))}</p>` : ''}
    </div>` : ''}
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#imFile').onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      st.text = String(reader.result || '');
      root.querySelector('#imText').value = st.text;
      toast('الملف اتقرا — دوس معاينة');
    };
    reader.readAsText(f, 'utf-8');
  };
  root.querySelector('#imKind').onchange = (e) => { st.kind = e.target.value; st.preview = null; st.report = null; viewImport(); };
  root.querySelector('#imPreview').onclick = () => {
    st.text = root.querySelector('#imText').value;
    st.preview = previewImport(st.text);
    st.report = null;
    viewImport();
  };
  const go = root.querySelector('#imGo');
  if (go) go.onclick = async () => {
    if (!await confirmSheet(`استيراد ${st.preview.count} سطر؟`)) return;
    if (st.kind === 'customers') {
      const before = { count: (state.customers || []).length, total: (state.customers || []).reduce((a, c) => a + Number(c.openingBalance || 0), 0) };
      const res = importCustomers(st.preview, state.customers || [], { updateExisting: true });
      for (const c of res.added) {
        const rec = { ...c, id: `cust-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`, workshopId: wid() };
        await db.put('customers', rec);
        state.customers.push(rec);
      }
      for (const c of res.updated) {
        await db.put('customers', c);
        state.customers = state.customers.map((x) => (x.id === c.id ? c : x));
      }
      st.report = reconcileReport(res, before);
    } else {
      const cat = state.settings.accessories || {};
      const existing = Object.entries(cat).map(([key, v]) => ({ id: key, code: v.code || '', name: v.name || key, category: v.category || '', unit: v.unit || '', price: v.price }));
      const res = importItems(st.preview, existing);
      const next = { ...cat };
      let seq = 0;
      for (const it of res.added) {
        const key = `acc-${Date.now().toString(36)}-${++seq}`;
        next[key] = { name: it.name, unit: it.unit || 'قطعة', price: it.price, code: it.code, category: it.category };
      }
      for (const it of res.updated) next[it.id] = { ...(cat[it.id] || {}), name: it.name, unit: it.unit || 'قطعة', price: it.price, code: it.code, category: it.category };
      state.settings.accessories = next;
      await saveWorkshop();
      await db.saveSettings(state.settings);
      st.report = reconcileReport(res, { count: existing.length, total: 0 });
    }
    toast('الاستيراد خلص');
    viewImport();
  };
}
// ===== لوحة القيادة =====
function viewDashboard() {
  setHeader('لوحة القيادة', '#/shop');
  const S = state.settings;
  const month = todayISO().slice(0, 7);
  const bal = stockBalances(stockDocs());
  const benches = (S.benches && S.benches.length ? S.benches : [{ id: 'b1', name: 'بنش ١', perDay: 2 }]);
  const plan = benchPlan(state.orders || [], benches, { today: todayISO() });
  const d = dashboardData(state, {
    deliveryRisk: () => deliveryRisk(state.orders || [], plan, { today: todayISO() }),
    stockBalances: bal,
    lowStock: (b) => lowStock(b, S),
    agingReport: () => agingOf(),
    monthlyReport: (exp) => monthlyReport(exp, month),
    // ربح الشهر من **نفس** الدالة اللي شاشة المصاريف والمساعد بيستخدموها (monthlyProfit).
    // قبل كده اللوحة كانت بتحسب من تقرير الفترة، فكانت تطلع −١٬٠٠٠ والمصاريف تقول ٦٬٥٠٠
    // لنفس الشهر. رقم واحد في كل الشاشات.
    salesReport: () => {
      try {
        const p = workshopMonthProfit(month);
        return { profit: p && p.netProfit != null ? p.netProfit : null };
      } catch (e) { return null; }
    },
    benchBoard: () => benchBoard(openForProduction(state.orders || []), state.scans || [], { today: todayISO() }),
    remakeReport: () => remakeReport(state.remakes || [], { from: `${month}-01`, to: todayISO() })
  }, { today: todayISO(), month });
  view().innerHTML = `
    <div class="card">
      <h2>النهاردة — ${esc(arDate(todayISO()))}</h2>
      <p class="muted">كل رقم هنا محسوب من المستندات في اللحظة، بنفس دوال الشاشات التانية.</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px">
      ${d.cards.map((c) => `<a class="card" href="${esc(c.href)}" style="margin:0;text-decoration:none">
        <div class="muted" style="font-size:12px">${esc(c.label)}</div>
        <div style="font-size:20px;font-weight:700;color:${c.alert ? 'var(--accent)' : 'inherit'}">${c.value == null ? '—' : (c.kind === 'money' ? egp(c.value) : esc(c.value))}</div>
      </a>`).join('')}
    </div>
    ${d.lateOrders.length ? `<div class="card" style="border:1px solid #e0b4b4">
      <h2>متأخر (${d.lateOrders.length})</h2>
      ${d.lateOrders.slice(0, 6).map((r) => `<div class="sum"><span>${esc(r.label)}${r.customer ? ' · ' + esc(r.customer) : ''}</span><span>وعد ${esc(arDate(r.dueDate))}</span></div>`).join('')}
    </div>` : ''}
    ${d.lowStock.length ? `<div class="card">
      <h2>تحت الحد الأدنى</h2>
      ${d.lowStock.map((l) => `<div class="sum"><span>${esc((S.profileSystems[l.profileSystem] || {}).name || l.profileSystem)} · ${esc(roleAr(l.role))}${l.color ? ' · ' + esc(l.color) : ''}</span><span>ناقص ${esc(l.short)}</span></div>`).join('')}
    </div>` : ''}
    <div style="height:12px"></div>`;
}
// ===== فرص البيع =====
function viewPipeline() {
  setHeader('فرص البيع', '#/orders');
  const leads = state.leads || [];
  const by = leadsByStage(leads);
  const tot = pipelineTotals(leads);
  const due = needsFollowUp(leads, { today: new Date(), days: 7 });
  const card = (l) => `<div class="item">
      <div class="grow">
        <div class="name">${esc(l.name)}${l.phone ? ' · ' + esc(l.phone) : ''}</div>
        <div class="sub">${l.value != null ? egp(l.value) : 'القيمة مش متسجلة'}${l.followUpAt ? ' · متابعة ' + esc(String(l.followUpAt).slice(0, 10)) : ''}${l.orderId ? ' · أمر ' + esc(l.orderId) : ''}</div>
        ${l.note ? `<div class="sub muted" style="font-size:12px">${esc(l.note)}</div>` : ''}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
        ${PIPE_OPEN.includes(l.stage) ? `<button class="btn" type="button" data-leadnext="${esc(l.id)}">المرحلة اللي بعدها</button>` : ''}
        ${canConvert(l) ? `<button class="btn primary" type="button" data-leadorder="${esc(l.id)}">حوّل لأمر شغل</button>` : ''}
        ${PIPE_OPEN.includes(l.stage) ? `<button class="btn" type="button" data-leadlost="${esc(l.id)}">خسارة</button>` : ''}
      </div>
    </div>`;
  view().innerHTML = `
    <div class="card">
      <h2>المسار</h2>
      <p class="muted" style="margin:0 0 8px">فرصة بتبدأ عميل محتمل، وبتتنقل عرض ← تفاوض ← فوز أو خسارة. كل نقلة بتتسجل بتاريخها، والفرصة اللي فازت بتتحوّل أمر شغل بضغطة.</p>
      <div class="sum"><span>فرص مفتوحة</span><b>${esc(tot.openCount)}</b></div>
      <div class="sum"><span>قيمة الفرص المفتوحة</span><b>${tot.openValue ? egp(tot.openValue) : 'مفيش قيمة مسجلة'}</b></div>
      ${tot.missingValues ? `<div class="sum" style="color:#b03030"><span>فرص من غير قيمة</span><b>${esc(tot.missingValues)}</b></div>` : ''}
      ${due.length ? `<div class="sum" style="color:#b03030"><span>محتاجة متابعة</span><b>${esc(due.length)}</b></div>` : ''}
    </div>
    <div class="card">
      <h2>فرصة جديدة</h2>
      <div class="row">
        <div style="flex:2"><label>الاسم</label><input id="leadName" placeholder="اسم العميل"></div>
        <div style="flex:1"><label>التليفون</label><input id="leadPhone" inputmode="tel" placeholder="01..."></div>
      </div>
      <div class="row">
        <div style="flex:1"><label>القيمة (ج)</label><input id="leadValue" type="text" inputmode="decimal" placeholder="مش متسجلة"></div>
        <div style="flex:1"><label>المصدر</label><input id="leadSource" placeholder="توصية / واتساب / معرض"></div>
      </div>
      <div class="field"><label>ملاحظة</label><input id="leadNote" placeholder="اللي العميل عايزه"></div>
      <button class="btn primary block" id="leadAdd">+ أضف الفرصة</button>
    </div>
    ${PIPE_STAGES.map((st) => `<div class="card">
      <h2>${esc(st.name)} (${esc((by[st.key] || []).length)})</h2>
      ${(by[st.key] || []).length ? (by[st.key] || []).map(card).join('') : '<p class="muted">مفيش فرص في المرحلة دي.</p>'}
    </div>`).join('')}
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#leadAdd').onclick = async () => {
    const lead = newLead({
      name: root.querySelector('#leadName').value,
      phone: root.querySelector('#leadPhone').value,
      value: root.querySelector('#leadValue').value,
      source: root.querySelector('#leadSource').value,
      note: root.querySelector('#leadNote').value
    });
    if (!lead) { toast('اكتب اسم العميل'); return; }
    await saveLeads([...(state.leads || []), lead]);
    toast('الفرصة اتسجلت');
    viewPipeline();
  };
  const nextStage = (stage) => {
    const i = PIPE_OPEN.indexOf(stage);
    if (i < 0) return 'won';
    return i < PIPE_OPEN.length - 1 ? PIPE_OPEN[i + 1] : 'won';
  };
  for (const b of root.querySelectorAll('[data-leadnext]')) {
    b.onclick = async () => {
      const l = (state.leads || []).find((x) => x.id === b.dataset.leadnext);
      if (!l) return;
      await replaceLead(moveStage(l, nextStage(l.stage), { by: (currentUser() || {}).name || '' }));
      viewPipeline();
    };
  }
  for (const b of root.querySelectorAll('[data-leadlost]')) {
    b.onclick = async () => {
      const l = (state.leads || []).find((x) => x.id === b.dataset.leadlost);
      if (!l) return;
      askSheet({
        title: 'سبب الخسارة (اختياري)',
        label: 'السبب',
        placeholder: 'السعر / العميل أجّل / منافس',
        onSave: async (why) => {
          await replaceLead(moveStage(l, 'lost', { note: why, by: (currentUser() || {}).name || '' }));
          viewPipeline();
        }
      });
    };
  }
  for (const b of root.querySelectorAll('[data-leadorder]')) {
    b.onclick = async () => {
      const l = (state.leads || []).find((x) => x.id === b.dataset.leadorder);
      if (!l || !canConvert(l)) return;
      const existing = (state.customers || []).find((c) => c.name === l.name && (l.phone ? c.phone === l.phone : true));
      let customer = existing;
      if (!customer) {
        customer = { id: `c-${Date.now().toString(36)}`, name: l.name, phone: l.phone, address: '', workshopId: wid() };
        await db.put('customers', customer);
        state.customers.push(customer);
      }
      state.draft = emptyDraft(customer);
      await replaceLead(linkOrder(l, state.draft.id || 'new', {}));
      location.hash = '#/order/new';
    };
  }
}

// ===== الأقواس والدورانات =====

/** سعر التصميم للعرض: ٠ مش سعر — لو التسعير ناقص بنقول «مش معروف». */
function designPriceText(tot) {
  if (!tot || tot.total == null) return t('design.priceUnknown');
  if (!tot.total) return t('design.priceUnknown');
  return egp(tot.total);
}
// ===== التصاميم: تصميم مستقل (أوضة + وحدات + سعر) من غير أمر شغل =====
function viewDesigns() {
  setHeader(t('design.title'), null);
  const list = state.designs || [];
  view().innerHTML = `
    <div class="card">
      <h2>${t('design.new')}</h2>
      <div class="field"><label>${t('design.name')}</label><input id="newDesignName" placeholder="${t('design.nameHint')}"></div>
      <div class="field"><label>${t('design.customer')}</label>
        <select id="newDesignCustomer"><option value="">${t('design.noCustomer')}</option>
          ${(state.customers || []).map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}
        </select>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap">
        ${ROOM_SHAPES.map((sh) => `<button type="button" class="btn" data-newdesign="${esc(sh.key)}" style="flex:1;min-width:110px;height:44px">${esc(t('room.shape.' + sh.key))}</button>`).join('')}
      </div>
      <p class="muted" style="font-size:12px;margin:8px 4px 0">${t('design.note')}</p>
    </div>
    <div class="list">
      ${list.length ? (() => {
        // صف واحد للتصميم الأصلي، وبدائله تحته — القايمة ما تتقلش
        const groups = new Map();
        for (const d of list) {
          const g = altGroupOf(d) || d.id;
          if (!groups.has(g)) groups.set(g, []);
          groups.get(g).push(d);
        }
        const rowOf = (d, isAlt) => {
          const tot = designTotals(d, state.settings || {});
          // التصميم الفاضي: بدل «السعر مش متسجل» (اللي بيقفل الشاشة) بنقول فاضي + زرار يكمّل
          const empty = !(tot.units || []).length || tot.total == null;
          const price = empty ? `<span class="badge">${esc(t('design.emptyPrice'))}</span>` : designPriceText(tot);
          return `<div class="item${isAlt ? ' altrow' : ''}"${isAlt ? ' style="padding-right:26px;font-size:13px"' : ''}>
          <a class="grow" href="#/design/${esc(d.id)}" style="text-decoration:none;color:inherit;display:block">
            <div class="name">${isAlt ? '↳ ' : ''}${esc(isAlt ? (altName(d) || t('design.untitled')) : (d.name || t('design.untitled')))}${d.approved ? ` <span class="badge">${t('design.altApproved')}</span>` : ''}</div>
            <div class="sub">${esc((d.customer && d.customer.name) || t('design.noCustomer'))} · ${arDigits(roomAreaM2(d.room))} ${t('unit.m2')} · ${d.orderId ? t('design.hasOrder') : t('design.noOrder')}</div>
          </a>
          <div class="amt">${price}</div>
          <a class="btn" href="#/design/${esc(d.id)}" style="height:34px;white-space:nowrap">${esc(empty ? t('design.continue') : t('design.open'))}</a>
          <button type="button" class="x" data-designdel="${esc(d.id)}" aria-label="${esc(t('common.delete'))}">✕</button>
        </div>`;
        };
        return [...groups.values()].map((g) => {
          const base = g.find((d) => !d.altName) || g[0];
          const alts = g.filter((d) => d.id !== base.id);
          return rowOf(base, false) + alts.map((d) => rowOf(d, true)).join('')
            + (alts.length ? `<a class="item" href="#/design/${esc(base.id)}/compare" style="justify-content:center;font-size:13px">${t('design.compareCount', { n: arDigits(alts.length + 1) })}</a>` : '');
        }).join('');
      })() : `<div class="empty">${t('design.empty')}</div>`}
    </div>`;
  view().querySelectorAll('[data-newdesign]').forEach((b) => {
    b.onclick = async () => {
      // ضغطتين على شكل = تصميمين بنفس الاسم (اللي حصل عند مينا). قفل + فتح الموجود.
      if (state.designCreating) return;
      const name = String((view().querySelector('#newDesignName') || {}).value || '').trim();
      const custId = (view().querySelector('#newDesignCustomer') || {}).value || '';
      const same = name
        ? (state.designs || []).find((d) => !d.altName && String(d.name || '').trim() === name && (!custId || d.customerId === custId))
        : null;
      if (same) { toast(t('design.existsOpen')); location.hash = `#/design/${same.id}`; return; }
      state.designCreating = true;
      try {
        const cust = (state.customers || []).find((c) => c.id === custId) || null;
        const d = newDesign({ name, customerId: custId || null, customer: cust ? { name: cust.name, phone: cust.phone || '' } : null, shape: b.dataset.newdesign });
        d.workshopId = wid();
        const ready = touchDesign(d, state.settings || {});
        await db.put('designs', ready);
        state.designs = [...(state.designs || []), ready];
        location.hash = `#/design/${ready.id}`;
      } finally { state.designCreating = false; }
    };
  });
  // مسح تصميم (بعد تأكيد) — التصميمات الفاضية كانت بتتراكم من غير طريقة تتشال
  view().querySelectorAll('[data-designdel]').forEach((btn) => {
    btn.onclick = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const d = (state.designs || []).find((x) => x.id === btn.dataset.designdel);
      if (!d) return;
      if (d.orderId) { toast(t('design.cantDelete')); return; }
      if (!await confirmSheet(t('design.deleteAsk', { name: d.name || t('design.untitled') }), { okText: t('common.delete') })) return;
      try { await db.del('designs', d.id); } catch (err) { void err; }
      state.designs = (state.designs || []).filter((x) => x.id !== d.id);
      viewDesigns();
    };
  });
}

function viewDesignRecord(id) {
  const design = (state.designs || []).find((d) => d.id === id);
  if (!design) { location.hash = '#/designs'; return; }
  setHeader(design.name || t('design.untitled'), '#/designs');
  const saveDesign = async (room) => {
    const prevDesign = JSON.parse(JSON.stringify(design));
    design.room = room;
    const ready = touchDesign(design, state.settings || {});
    Object.assign(design, ready);
    await db.put('designs', design);
    state.designs = (state.designs || []).map((x) => (x.id === design.id ? design : x));
    // نسخة الرسم بتتسجل من هنا — قبل كده كانت بتتسجل من حفظ أمر الشغل بس،
    // فالتصميم اللي لسه تصميم كان بيعدّل من غير ما يبان في السجل
    try { await logDesignSave(design, prevDesign); } catch (err) { console.warn('designlog', err); }
  };
  const priceCard = () => {
  const tot = designTotals(design, state.settings || {});
  const noUnits = !(tot.units || []).length;
  return `<div class="card" id="designPrice">
      <div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">${t('design.price')}</h2>
        <span class="muted" style="font-size:12px">${design.orderId ? t('design.hasOrder') : t('design.noOrder')}</span></div>
      <div class="sum"><span>${t('design.roomArea')}</span><b>${arDigits(roomAreaM2(design.room))} ${t('unit.m2')}</b></div>
      ${(tot.units || []).length ? `<div class="sum"><span>${t('design.unitsArea')}</span><b>${arDigits(tot.areaM2 || 0)} ${t('unit.m2')}</b></div>` : ''}
      <div class="sum"><span>${t('design.unitsCount')}</span><b>${arDigits((tot.units || []).length)}</b></div>
      <div class="sum" style="font-size:18px;font-weight:700"><span>${t('design.total')}</span><span>${noUnits ? esc(t('design.startWithUnit')) : designPriceText(tot)}</span></div>
      ${tot.missingPrices && tot.missingPrices.length ? `<p class="muted" style="font-size:12px">${t('design.missingPrices', { list: tot.missingPrices.join(' · ') })}</p>` : ''}
      ${tot.error ? `<p class="muted" style="font-size:12px">${esc(tot.error)}</p>` : ''}
      <div class="field" style="margin-top:8px"><label>${t('design.pricePerM2')}</label>
        <input id="designPricePerM2" type="text" inputmode="decimal" value="${design.pricing && design.pricing.pricePerM2 != null ? esc(design.pricing.pricePerM2) : ''}" placeholder="${t('design.priceFromSettings')}">
      </div>
      <a class="btn primary block" href="#/design/${esc(design.id)}/3d" style="margin-top:10px;text-align:center;font-size:16px">${esc(t('design.threeDBig'))}</a>
      <div class="row" style="gap:6px;margin-top:8px">
        <a class="btn" style="flex:1" href="#/design/${esc(design.id)}/quote">${t('design.quote')}</a>
        <a class="btn" style="flex:1" href="#/design/${esc(design.id)}/print/quote">${t('ord.printedQuote')}</a>
      </div>
      <div class="row" style="gap:6px;margin-top:8px">
        <button class="btn ${noUnits ? '' : 'primary'} block" type="button" id="designToOrder" ${design.orderId ? 'disabled' : ''}>${design.orderId ? t('design.orderDone') : t('design.makeOrder')}</button>
      </div>
      ${!design.orderId && noUnits ? `<p class="muted" style="font-size:12px;margin:6px 4px 0">${esc(t('design.needUnitsFirst'))}</p>` : ''}
      <div class="row" style="gap:6px;margin-top:8px">
        <button class="btn" type="button" id="designAltNew" style="flex:1">${t('design.altNew')}</button>
        ${altSiblings(state.designs || [], design).length > 1 ? `<a class="btn" style="flex:1;text-align:center" href="#/design/${esc(design.id)}/compare">${t('design.compareCount', { n: arDigits(altSiblings(state.designs || [], design).length) })}</a>` : ''}
      </div>
      ${altSiblings(state.designs || [], design).length > 1 ? `<p class="muted" style="font-size:12px;margin:6px 4px 0">${(() => {
        const app = approvedAlternative(state.designs || [], design);
        if (!app) return t('design.altNotApprovedNote');
        return app.id === design.id ? t('design.altApprovedNote', { name: esc(altName(design) || t('design.altBase')) })
          : `${t('design.altApprovedNote', { name: esc(altName(app) || t('design.altBase')) })} · <a href="#/design/${esc(app.id)}">${t('design.open')}</a>`;
      })()}</p>` : ''}
    </div>`;
  };
  const bindCard = () => {
    // الرجوع لنسخة قديمة: بيرجّع التصميم زي ما كان وقت النسخة (وحدات + غرفة + سعر)
    view().querySelectorAll('[data-designrestore]').forEach((btn) => {
      btn.onclick = async () => {
        const rev = revisionById(state.designLog || [], btn.dataset.designrestore);
        if (!rev || !rev.designSnapshot) { toast(t('ord.noVersions')); return; }
        if (!await confirmSheet(t('ord.restoreAsk'), { okText: t('ord.restore') })) return;
        const before = JSON.parse(JSON.stringify(design));
        const restored = JSON.parse(JSON.stringify(rev.designSnapshot));
        Object.assign(design, restored);
        const ready = touchDesign(design, state.settings || {});
        Object.assign(design, ready);
        await db.put('designs', design);
        state.designs = (state.designs || []).map((x) => (x.id === design.id ? design : x));
        try { await logDesignSave(design, before); } catch (err) { console.warn('designlog', err); }
        toast(t('ord.restored'));
        route();
      };
    });
    const priceEl = $('#designPricePerM2');
    if (priceEl) priceEl.onchange = async () => {
      design.pricing = { ...(design.pricing || {}), pricePerM2: priceEl.value === '' ? null : num(priceEl.value) };
      await saveDesign(design.room);
      rerenderPlan();
    };
    const altNew = $('#designAltNew');
    if (altNew) altNew.onclick = async () => {
      if (altNew.disabled) return;
      altNew.disabled = true; // ضغطة واحدة = نسخة واحدة
      const siblings = altSiblings(state.designs || [], design);
      const copy = makeAlternative(design, { index: siblings.length + 1 });
      copy.workshopId = wid();
      copy.customerId = design.customerId || null;
      copy.customer = design.customer ? { ...design.customer } : null;
      await db.put('designs', copy);
      state.designs = [...(state.designs || []), copy];
      toast(t('design.altCreated'));
      location.hash = `#/design/${copy.id}`;
    };
    const toOrder = $('#designToOrder');
    if (toOrder) toOrder.onclick = async () => {
      if (design.orderId) { location.hash = `#/order/${design.orderId}`; return; }
      if (toOrder.disabled) return;
      toOrder.disabled = true; // ضغطة واحدة = أمر واحد، مهما اتكررت
      const draft = designDraftForOrder(design, state.settings || {});
      const c = computeOrder(draft, state.settings || {});
      if (!(draft.units || []).length) {
        // الرسالة القديمة «كمّل المقاسات» كانت مضلّلة: المشكلة مفيش وحدات أصلًا
        toOrder.disabled = false;
        toast(t('design.noUnitsYet'));
        location.hash = `#/design/${design.id}/3d`;
        return;
      }
      if (c.error || !(c.lines || []).length) { toOrder.disabled = false; toast(c.error || t('design.notReady')); return; }
      const rec = orderRecord({ ...draft, id: uid('o'), status: 'new' }, c);
      rec.workshopId = wid();
      rec.designRef = { designId: design.id, hash: designHash(design) };
      await db.put('orders', rec);
      state.orders = [...(state.orders || []), rec];
      const linked = { ...design, orderId: rec.id, orderAt: rec.date, updatedAt: new Date().toISOString() };
      await db.put('designs', linked);
      state.designs = (state.designs || []).map((x) => (x.id === linked.id ? linked : x));
      toast(t('design.orderCreated'));
      location.hash = `#/order/${rec.id}`;
    };
  };
  const versionsCard = () => {
    const revs = revisionsOf(state.designLog || [], `design:${design.id}`);
    return `<div class="card" id="designVersions">
      <h2>${t('ord.drawingVersion')}</h2>
      <p class="muted" style="margin:0 0 8px">${t('ord.drawingNote')}</p>
      <div class="sum"><span>${t('ord.versionsCount')}</span><b>${arDigits(revs.length)}</b></div>
      <div class="muted" style="font-size:12px">${t('ver.capNote', { n: arDigits(DESIGN_VERSION_CAP) })}</div>
      ${revs.length ? revs.map((r, i) => `<div class="item">
          <div class="grow">
            <div class="name">${t('ord.versionNo', { n: arDigits(revs.length - i) })} · ${esc(String(r.at).slice(0, 16).replace('T', ' '))}</div>
            <div class="sub">${esc(r.by)} · ${esc(r.summary)}</div>
          </div>
          <button class="btn" type="button" data-designrestore="${esc(r.id)}">${t('ord.restore')}</button>
        </div>`).join('') : `<p class="muted">${t('ord.noVersions')}</p>`}
    </div>`;
  };
  renderRoomPlan(design.room, { back: '#/designs', save: saveDesign, topHtml: () => priceCard() + versionsCard(), afterRender: bindCard });
}


// ===== البدائل: نسخ من نفس التصميم جنب بعض =====
// كل بديل تصميم كامل، والأرقام من نفس حساب التصميم — مفيش حساب تاني للمقارنة.
function diffMoneyText(n) {
  if (n == null || !n) return '—';
  return `${n > 0 ? '+' : '−'}${egp(Math.abs(n))}`;
}

function viewDesignCompare(id) {
  const design = (state.designs || []).find((d) => d.id === id);
  if (!design) { location.hash = '#/designs'; return; }
  const siblings = altSiblings(state.designs || [], design);
  const cmp = compareAlternatives(state.designs || [], design, state.settings || {});
  setHeader(t('design.compare'), `#/design/${esc(design.id)}`);
  view().innerHTML = `
    <div class="card">
      <h2>${t('design.compare')}</h2>
      <p class="muted" style="font-size:12px;margin:0 0 8px">${t('design.compareNote')}</p>
      <div class="row" style="gap:6px">
        <button class="btn" type="button" id="cmpNew" style="flex:1">${t('design.altNew')}</button>
        <a class="btn" style="flex:1;text-align:center" href="#/design/${esc(design.id)}">${t('design.backToDesign')}</a>
      </div>
    </div>
    <div class="row no-print" style="gap:10px;overflow-x:auto;padding-bottom:6px;align-items:stretch">
      ${cmp.rows.map((r) => `<div class="card" data-alt="${esc(r.id)}" style="flex:0 0 calc(50% - 6px);min-width:0;margin:0;font-size:13px">
        <div class="row" style="justify-content:space-between;align-items:center;gap:6px">
          <b style="font-size:15px">${esc(r.name || t('design.altBase'))}</b>
          ${r.approved ? `<span class="badge">${t('design.altApproved')}</span>` : ''}
        </div>
        <canvas data-canvas="${esc(r.id)}" style="width:100%;margin-top:6px"></canvas>
        <div class="sum"><span>${t('design.roomArea')}</span><b>${arDigits(r.roomArea)} ${t('unit.m2')}</b></div>
        <div class="sum"><span>${t('design.unitsArea')}</span><b>${r.unitsArea == null ? t('design.priceUnknown') : `${arDigits(r.unitsArea)} ${t('unit.m2')}`}</b></div>
        <div class="sum"><span>${t('design.unitsCount')}</span><b>${arDigits(r.unitsCount)}</b></div>
        <div class="sum" style="font-size:17px;font-weight:700"><span>${t('design.total')}</span><span>${r.total == null ? t('design.priceUnknown') : egp(r.total)}</span></div>
        <div class="sum"><span>${t('design.altDiffPrice')}</span><span>${diffMoneyText(r.diffTotal)}</span></div>
        <div class="sum"><span>${t('design.altDiffArea')}</span><span>${r.diffArea == null || !r.diffArea ? '—' : `${r.diffArea > 0 ? '+' : '−'}${arDigits(Math.abs(r.diffArea))} ${t('unit.m2')}`}</span></div>
        ${r.isCheapest && cmp.count > 1 ? `<div class="badge" style="margin-top:6px">${t('design.altCheapest')}</div>` : ''}
        ${r.error ? `<p class="muted" style="font-size:12px">${esc(r.error)}</p>` : ''}
        <div class="row" style="gap:6px;margin-top:8px">
          <button class="btn ${r.approved ? '' : 'primary'}" type="button" data-approve="${esc(r.id)}" style="flex:1" ${r.approved ? 'disabled' : ''}>${r.approved ? t('design.altApproved') : t('design.altApprove')}</button>
          <a class="btn" style="flex:1;text-align:center" href="#/design/${esc(r.id)}">${t('design.open')}</a>
        </div>
      </div>`).join('')}
    </div>
    <div class="card">
      <div class="row" style="justify-content:space-between;align-items:center">
        <span>${t('design.altInQuote')}</span>
        <button class="btn" type="button" id="cmpInQuote" style="min-width:90px">${siblings.some((d) => d.showComparison) ? t('design.altQuoteOn') : t('design.altQuoteOff')}</button>
      </div>
      <p class="muted" style="font-size:12px;margin:6px 4px 0">${t('design.altInQuoteNote')}</p>
      <a class="btn block" style="margin-top:8px;text-align:center" href="#/design/${esc(design.id)}/print/quote">${t('ord.printedQuote')}</a>
    </div>`;
  for (const cv of view().querySelectorAll('canvas[data-canvas]')) {
    const d = siblings.find((x) => x.id === cv.dataset.canvas);
    if (d) { try { drawDesign(cv, d, state.settings || {}, { height: 120 }); } catch (e) { void e; } }
  }
  const newBtn = $('#cmpNew');
  if (newBtn) newBtn.onclick = async () => {
    if (newBtn.disabled) return;
    newBtn.disabled = true;
    const copy = makeAlternative(design, { index: siblings.length + 1 });
    copy.workshopId = wid();
    copy.customerId = design.customerId || null;
    copy.customer = design.customer ? { ...design.customer } : null;
    await db.put('designs', copy);
    state.designs = [...(state.designs || []), copy];
    toast(t('design.altCreated'));
    location.hash = `#/design/${copy.id}`;
  };
  view().querySelectorAll('[data-approve]').forEach((b) => {
    b.onclick = async () => {
      if (b.disabled) return;
      b.disabled = true;
      const next = approveAlternative(state.designs || [], b.dataset.approve);
      for (const d of next) {
        const before = (state.designs || []).find((x) => x.id === d.id);
        if (before && before.approved !== d.approved) await db.put('designs', d);
      }
      state.designs = next;
      toast(t('design.altApprovedToast'));
      viewDesignCompare(id);
    };
  });
  const q = $('#cmpInQuote');
  if (q) q.onclick = async () => {
    // الإعداد للمجموعة كلها: عرض السعر بيطلع بالبديل المعتمد
    const on = !siblings.some((d) => d.showComparison);
    for (const d of siblings) {
      d.showComparison = on;
      await db.put('designs', d);
      state.designs = (state.designs || []).map((x) => (x.id === d.id ? d : x));
    }
    viewDesignCompare(id);
  };
}

// ===== مجسم التصميم 3D =====
// التصميم نفسه هو المصدر: الوحدات بمقاساتها ومكانها على الحيطة، وكل وحدة وحدة واحدة.
/**
 * «+ وحدة» من جوه المجسم: بتضيف فتحة (شباك/باب) على الحيطة الأولى وتحدّث الرسم فورًا.
 * قبل كده كان مفيش أي طريقة تضيف وحدة من شاشة المجسم — المستخدم كان بيتنقل بين ٤ شاشات.
 */
function addDesignUnitSheet(design, after, save) {
  const walls = (design.room && design.room.walls) || [];
  if (!walls.length) { toast(t('du.noRoom')); return; }
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = `<div class="sheetbox">
    <h2 style="margin:0 0 10px">${esc(t('du.title'))}</h2>
    <div class="field"><label>${esc(t('du.kind'))}</label>
      <select id="duKind">
        <option value="window">${esc(t('du.window'))}</option>
        <option value="door">${esc(t('du.door'))}</option>
      </select></div>
    <div class="row" style="gap:6px">
      <div style="flex:1"><label>${esc(t('du.w'))}</label><input id="duW" inputmode="decimal" value="120"></div>
      <div style="flex:1"><label>${esc(t('du.h'))}</label><input id="duH" inputmode="decimal" value="140"></div>
    </div>
    <button class="btn primary block" id="duSave" style="margin-top:10px">${esc(t('common.add'))}</button>
    <button class="btn block" id="duCancel" style="margin-top:8px">${esc(t('common.cancel'))}</button>
  </div>`;
  document.body.appendChild(sheet);
  const close = () => sheet.remove();
  sheet.querySelector('#duCancel').onclick = close;
  sheet.querySelector('#duSave').onclick = async () => {
    const kind = sheet.querySelector('#duKind').value;
    const w = Number(sheet.querySelector('#duW').value) || 0;
    const h = Number(sheet.querySelector('#duH').value) || 0;
    if (!(w > 0) || !(h > 0)) { toast(t('du.badSize')); return; }
    // أطول حيطة: الفتحة بتتحط على اللي فيها مكان، مش على أول حيطة بالضرورة
    const wall = longestWall(design.room) || walls[0];
    const res = addOpening(wall, { kind, widthCm: w, heightCm: h });
    // سبب الرفض الحقيقي (الحيطة أقصر من الفتحة / زحمة فتحة تانية) بدل رسالة عامة
    if (!res.ok) { toast(res.error || t('du.clash')); return; }
    design.room = { ...design.room, walls: walls.map((x) => (x.id === wall.id ? res.wall : x)) };
    design.units = syncDesignUnits(design, state.settings || {});
    design.updatedAt = new Date().toISOString();
    if (typeof save === 'function') { try { await save(design); } catch (e) { void e; } }
    else {
      try { await db.put('designs', design); } catch (e) { void e; }
      state.designs = (state.designs || []).map((x) => (x.id === design.id ? design : x));
    }
    close();
    toast(t('du.added'));
    if (after) after();
  };
}

/**
 * «تصميم 3D» من الرئيسية: شاشة واحدة — شكل + مقاسات + لون، والمجسم بيطلع جاهز فورًا
 * بوحدات متولّدة تلقائيًا من المقاسات. مفيش خطوات ولا قفز بين شاشات.
 */
function viewQuick3D() {
  setHeader(t('q3.title'), '#/');
  if (!state.q3) state.q3 = { shape: 'line', lengthCm: 300, depthCm: 220, heightCm: 260, colour: '', name: '' };
  const q = state.q3;
  const build = () => {
    const ks = kitchenSettings(state.settings);
    const room = newRoom({ shape: 'rect', widthCm: q.lengthCm, depthCm: q.depthCm, heightCm: q.heightCm, name: t('q3.room') });
    const layout = layoutKitchen({
      shape: q.shape, lengthCm: q.lengthCm, secondCm: q.depthCm, thirdCm: q.depthCm,
      baseHCm: 85, wallHCm: 70, marbleHCm: 4, fillerGapCm: ks.fillerGapCm, corner: ks.corner
    });
    // الوحدات بتتحط على الحيطة فعليًا — الرسم بيقرا «المحطوط» مش قايمة الوحدات،
    // فبدون كده كان المجسم بيطلع أوضة فاضية وعدد الوحدات ٨.
    let wall = (room.walls || [])[0];
    for (const lu of (layout.units || [])) {
      if (!wall) break;
      const res = placeUnit(wall, {
        kind: lu.tier === 'wall' ? 'wall' : 'base',
        widthCm: lu.widthCm, heightCm: lu.heightCm, depthCm: lu.depthCm || 60
      });
      if (res && res.ok) wall = res.wall;
    }
    room.walls = (room.walls || []).map((w, i) => (i === 0 ? wall : w));
    const design = { id: 'q3', name: q.name || t('q3.name'), room, units: [] };
    design.units = syncDesignUnits(design, state.settings || {});
    // الوحدة الضيقة (أقل من ٤٥ سم) بدرفة واحدة: درفتين على ٣٠ سم = ١٥ سم للدرفة
    // وده بيطلع خطأ «الدرفة أضيق من ٢٠ سم» ويمنع السعر.
    design.units = design.units.map((u) => {
      const w = Number(u.widthCm) || 0;
      const next = { ...u };
      if (w > 0 && w < 45) { next.leaves = 1; next.sashes = 1; }
      if (q.colour) next.color = q.colour;
      return next;
    });
    return design;
  };
  const design = build();
  view().innerHTML = `
    <div class="card">
      <h2>${esc(t('q3.title'))}</h2>
      <div class="d3presets">
        ${[['line', t('dw.shapeLine')], ['l', t('dw.shapeL')], ['u', t('dw.shapeU')]].map(([k, n]) => `<button type="button" class="dpreset${q.shape === k ? ' on' : ''}" data-q3="shape" data-q3v="${k}">${esc(n)}</button>`).join('')}
      </div>
      <div class="row" style="gap:6px;margin-top:8px">
        <div style="flex:1"><label>${esc(t('q3.length'))}</label><input id="q3Len" inputmode="decimal" value="${esc(q.lengthCm)}"></div>
        <div style="flex:1"><label>${esc(t('q3.depth'))}</label><input id="q3Dep" inputmode="decimal" value="${esc(q.depthCm)}"></div>
        <div style="flex:1"><label>${esc(t('q3.height'))}</label><input id="q3Hgt" inputmode="decimal" value="${esc(q.heightCm)}"></div>
      </div>
      <div class="field" style="margin-top:8px"><label>${esc(t('dw.colour'))}</label>
        <div class="colrow">${finishesOf(state.settings, ((design.units || [])[0] || {}).profileSystem || '').map((f) => `<button type="button" class="colchip${String(f.name) === String(q.colour) ? ' on' : ''}" data-q3="colour" data-q3v="${esc(f.name)}">
          <span class="colsw" style="background:${esc(f.hex || '#f2f2f2')}"></span><span class="colname">${esc(finishLabel(f))}</span></button>`).join('')}</div>
      </div>
    </div>
    <div class="card" style="display:flex;gap:8px;align-items:flex-end">
      <div style="flex:1"><label>${esc(t('q3.nameLabel'))}</label><input id="q3Name" value="${esc(q.name)}" placeholder="${esc(t('q3.name'))}"></div>
      <div style="text-align:center"><div class="muted" style="font-size:11px">${esc(t('design.unitsCount'))}</div><b>${esc(arDigits((design.units || []).length))}</b></div>
      <button class="btn primary" type="button" id="q3Save">${esc(t('q3.save'))}</button>
    </div>
    <div id="q3box"></div>
    <div style="height:12px"></div>`;
  drawDesignScene($('#q3box'), design, state.settings || {});

  const redraw = () => viewQuick3D();
  view().querySelectorAll('[data-q3]').forEach((b) => {
    b.onclick = () => { state.q3[b.dataset.q3] = b.dataset.q3v; redraw(); };
  });
  ['#q3Len', '#q3Dep', '#q3Hgt'].forEach((sel, i) => {
    const el = $(sel);
    if (!el) return;
    el.addEventListener('change', () => {
      const key = ['lengthCm', 'depthCm', 'heightCm'][i];
      const v = Number(el.value) || 0;
      if (v > 0) { state.q3[key] = v; redraw(); }
    });
  });
  const nameEl = $('#q3Name');
  if (nameEl) nameEl.addEventListener('change', () => { state.q3.name = nameEl.value.trim(); });
  const saveBtn = $('#q3Save');
  if (saveBtn) saveBtn.onclick = async () => {
    if (saveBtn.disabled) return;
    saveBtn.disabled = true;
    const d = newDesign({ name: state.q3.name || t('q3.name'), shape: 'rect' });
    d.room = design.room;
    d.units = design.units;
    d.workshopId = wid();
    const ready = touchDesign(d, state.settings || {});
    await db.put('designs', ready);
    state.designs = [...(state.designs || []), ready];
    state.q3 = null;
    toast(t('dw.saved'));
    location.hash = `#/design/${ready.id}`;
  };
}

function viewDesign3D(id) {
  const design = (state.designs || []).find((d) => d.id === id);
  if (!design) { location.hash = '#/designs'; return; }
  setHeader(t('design.threeD'), `#/design/${esc(id)}`);
  const units = (design.units || []).length ? design.units : syncDesignUnits(design, state.settings || {});
  view().innerHTML = `
    <div class="card">
      <h2>${t('design.threeD')}</h2>
      <p class="muted" style="font-size:12px;margin:0 0 8px">${t('design.threeDNote')}</p>
      <div id="d3box"></div>
      <div class="sum" style="margin-top:8px"><span>${t('design.unitsCount')}</span><b>${arDigits(units.length)}</b></div>
      <button class="btn primary block" type="button" id="d3AddUnit" style="margin-top:8px">+ ${esc(t('d3.unit'))}</button>
      <a class="btn block" href="#/design/${esc(id)}" style="margin-top:8px">${t('design.backToDesign')}</a>
    </div>`;
  drawDesignScene($('#d3box'), design, state.settings || {});
  const addBtn = $('#d3AddUnit');
  if (addBtn) addBtn.onclick = () => addDesignUnitSheet(design, () => viewDesign3D(id));
}

function drawDesignScene(box, design, settings) {
  if (!box) return;
  box.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'scene-wrap';
  const cv = document.createElement('canvas');
  cv.className = 'scene';
  cv.style.touchAction = 'none';
  wrap.appendChild(cv);
  box.appendChild(wrap);
  let zoom = 1, panX = 0, panY = 0, turn = 0;
  const baseYaw = designYaw(design);
  const paint = () => {
    try {
      const made = drawDesign(cv, design, settings, { zoom, panX, panY, yaw: baseYaw + turn });
      if (!made) wrap.textContent = t('scene.unavailable');
    } catch (e) { wrap.setAttribute('data-err', String(e && e.message)); wrap.textContent = t('scene.unavailable'); }
  };
  paint();
  const bar = document.createElement('div');
  bar.className = 'row no-print';
  bar.style.cssText = 'gap:6px;margin-top:6px;justify-content:center';
  const mk = (label, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.textContent = label;
    b.style.cssText = 'min-width:52px;height:40px';
    b.onclick = fn; bar.appendChild(b);
  };
  mk('+', () => { zoom = Math.min(2.6, zoom * 1.2); paint(); });
  mk('−', () => { zoom = Math.max(0.5, zoom / 1.2); paint(); });
  mk(t('design.turn'), () => { turn += Math.PI / 3; paint(); });
  mk('↺', () => { zoom = 1; panX = 0; panY = 0; turn = 0; paint(); });
  box.appendChild(bar);
  let dragging = false, lx = 0, ly = 0;
  cv.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    panX += (e.clientX - lx) / 1.5; panY += (e.clientY - ly) / 1.5;
    lx = e.clientX; ly = e.clientY;
    paint();
  });
  const stop = () => { dragging = false; };
  cv.addEventListener('pointerup', stop);
  cv.addEventListener('pointercancel', stop);
}

// ===== المسقط: الأوضة والحيطان والفتحات =====
function viewRooms() {
  setHeader(t('room.title'), null);
  const list = state.rooms || [];
  view().innerHTML = `
    <div class="card">
      <h2>${t('room.new')}</h2>
      <div class="row" style="gap:6px;flex-wrap:wrap">
        ${ROOM_SHAPES.map((sh) => `<button type="button" class="btn" data-newroom="${esc(sh.key)}" style="flex:1;min-width:120px;height:44px">${esc(t('room.shape.' + sh.key))}</button>`).join('')}
      </div>
      <p class="muted" style="font-size:12px;margin:8px 4px 0">${t('room.note')}</p>
    </div>
    <div class="list">
      ${list.length ? list.map((r) => `<a class="item" href="#/room/${esc(r.id)}">
        <div class="grow"><div class="name">${esc(r.name || t('room.untitled'))}</div>
        <div class="sub">${esc(hasKey('room.shape.' + r.shape) ? t('room.shape.' + r.shape) : ((ROOM_SHAPES.find((s2) => s2.key === r.shape) || {}).name || ''))} · ${arDigits(roomPerimeterCm(r))} ${t('unit.cm')} محيط · ${arDigits(roomAreaM2(r))} ${t('unit.m2')} · ${arDigits((r.walls || []).reduce((a, w) => a + (w.openings || []).length, 0))} ${t('room.openings')}</div></div>
        <div class="amt">›</div></a>`).join('') : `<div class="empty">${t('room.empty')}</div>`}
    </div>`;
  view().querySelectorAll('[data-newroom]').forEach((b) => {
    b.onclick = async () => {
      const room = newRoom({ shape: b.dataset.newroom });
      room.workshopId = wid();
      await db.put('rooms', room);
      state.rooms = [...(state.rooms || []), room];
      location.hash = `#/room/${room.id}`;
    };
  });
}

// سياق الرسم الحالي: الشاشة نفسها بتستخدمها شاشة «مسقط الأوضة» وشاشة «التصميم»
let planCtx = null;
function rerenderPlan() { if (planCtx) renderRoomPlan(planCtx.room, planCtx.opts); }

// كتالوج الرخام: بيتقرا من الكتالوج المسجّل بس (settings.marble) — مفيش قايمة مخترعة
function marbleOptions(settings) {
  return marbleList(settings);
}

// سطر التشطيب زي ما بيتطبع: خامة · لون · رخامة — الأجزاء الفاضية بتتشال
function finishLine(room) {
  const f = (room || {}).finish || {};
  const mat = String(f.material || '');
  const matName = mat ? ((state.settings || {}).materials || {})[mat] : '';
  const name = (matName && (matName.name || matName)) || mat;
  return [name, f.color, f.marble].filter(Boolean).join(' · ');
}

function viewRoomPlan(id) {
  const room = (state.rooms || []).find((r) => r.id === id);
  if (!room) { location.hash = '#/rooms'; return; }
  setHeader(room.name || t('room.untitled'), '#/rooms');
  renderRoomPlan(room, {
    save: async (r) => { await db.put('rooms', r); state.rooms = (state.rooms || []).map((x) => (x.id === r.id ? r : x)); }
  });
}

// كل الألوان المسجّلة في البرنامج (إنهاءات القطاعات + جدول الألوان) — مصدر الـ3D.
function allFinishes(S = {}) {
  const seen = new Map();
  for (const ps of Object.values(S.profileSystems || {})) {
    for (const f of (ps && ps.finishes) || []) {
      const name = String((f && f.name) || '').trim();
      if (name && !seen.has(name)) seen.set(name, { name, hex: f.hex || '' });
    }
  }
  for (const f of Array.isArray(S.colors) ? S.colors : []) {
    const name = String((f && (f.name || f.key)) || '').trim();
    if (name && !seen.has(name)) seen.set(name, { name, hex: f.hex || '' });
  }
  return seen.size ? [...seen.values()] : BUNDLED_FINISHES;
}

function renderRoomPlan(room, opts = {}) {
  planCtx = { room, opts };
  const chain = dimensionChain(room);
  const topHtml = typeof opts.topHtml === 'function' ? opts.topHtml(room) : (opts.topHtml || '');
  view().innerHTML = `
    ${topHtml}
    <div class="card">
      <div class="field"><label>${t('room.name')}</label><input id="roomName" value="${esc(room.name || '')}" placeholder="${t('room.untitled')}"></div>
      <canvas id="planCanvas" style="width:100%;height:300px;display:block;border-radius:12px;background:#f4f1ea;touch-action:none"></canvas>
      <p class="muted" style="font-size:12px;margin:6px 2px 0">${t('room.dragHint')}</p>
      <div class="sum" style="margin-top:8px"><span>${t('room.perimeter')}</span><b>${arDigits(roomPerimeterCm(room))} ${t('unit.cm')}</b></div>
      <div class="sum"><span>${t('room.area')}</span><b>${arDigits(roomAreaM2(room))} ${t('unit.m2')}</b></div>
    </div>
    <div class="card">
      <h2>${t('room.walls')}</h2>
      ${chain.map((d, i) => `<div style="border-top:1px solid var(--line);padding:8px 0">
        <div class="sum"><span>${t('room.wall')} ${arDigits(i + 1)}</span><b>${arDigits(d.lengthCm)} ${t('unit.cm')}</b></div>
        <div class="row" style="gap:6px;margin-top:6px">
          <div style="flex:1"><label>${t('room.length')}</label><input type="text" inputmode="decimal" data-walllen="${esc(d.id)}" value="${esc(d.lengthCm)}"></div>
          <div style="flex:1"><label>${t('room.angle')}</label><input type="text" inputmode="decimal" data-wallang="${esc(d.id)}" value="${esc(d.angleDeg)}"></div>
        </div>
        ${(room.walls[i].openings || []).map((o) => `<div class="sum"><span>${esc(hasKey('room.opening.' + o.kind) ? t('room.opening.' + o.kind) : ((ROOM_OPENING_KINDS.find((k) => k.key === o.kind) || {}).name || ''))} ${arDigits(o.widthCm)}×${arDigits(o.heightCm)} ${t('unit.cm')}</span>
          <span class="muted">${t('room.at')} ${arDigits(o.offsetCm)} ${t('unit.cm')}</span></div>
          <div class="row" style="gap:6px;margin:4px 0 2px;align-items:flex-end">
            <div style="flex:1"><label>${t('unit.sashes')}</label><input type="text" inputmode="decimal" inputmode="numeric" min="1" max="8" data-opsashes="${esc(o.id)}" data-wall="${esc(d.id)}" value="${esc(o.sashes == null ? 1 : o.sashes)}"></div>
            <div style="flex:1"><label>${t('room.glass')}</label><select data-opglass="${esc(o.id)}" data-wall="${esc(d.id)}">
              <option value="">${t('room.glassDefault')}</option>
              ${Object.keys((state.settings || {}).glass || {}).map((g) => `<option value="${esc(g)}" ${(o.glass || '') === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
            </select></div>
          </div>`).join('')}
        <div class="row" style="gap:6px;margin-top:6px;align-items:flex-end">
          <div style="flex:1.2"><label>${t('room.openingKind')}</label><select data-opkind="${esc(d.id)}">${ROOM_OPENING_KINDS.map((k) => `<option value="${esc(k.key)}">${esc(t('room.opening.' + k.key))}</option>`).join('')}</select></div>
          <div style="flex:1"><label>${t('room.width')}</label><input type="text" inputmode="decimal" data-opw="${esc(d.id)}" value="120"></div>
          <div style="flex:1"><label>${t('room.height')}</label><input type="text" inputmode="decimal" data-oph="${esc(d.id)}" value="140"></div>
          <button class="btn" type="button" data-addop="${esc(d.id)}">${t('room.addOpening')}</button>
        </div>
      </div>`).join('')}
      <p class="muted" style="font-size:12px" id="roomMsg" role="status"></p>
    </div>
    <div class="card" id="roomFinish">
      <h2>${t('rf.title')}</h2>
      <p class="muted" style="font-size:12px;margin:0 0 8px">${t('rf.note')}</p>
      <div class="row" style="gap:6px;align-items:flex-end">
        <div style="flex:1"><label>${t('rf.material')}</label><select id="rfMaterial">
          <option value="">${t('rf.none')}</option>
          ${materialList(state.settings || {}).map((m) => `<option value="${esc(m.key)}" ${((room.finish || {}).material || '') === m.key ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
        </select></div>
        <div style="flex:1"><label>${t('rf.color')}</label><select id="rfColor">
          <option value="">${t('rf.none')}</option>
          ${(() => { const ps = (state.settings || {}).defaultProfileSystem || Object.keys((state.settings || {}).profileSystems || {})[0]; const list = finishesOf(state.settings || {}, ps) || []; return list.map((f) => `<option value="${esc(f.name)}" ${((room.finish || {}).color || '') === f.name ? 'selected' : ''}>${esc(f.name)}</option>`).join(''); })()}
        </select></div>
      </div>
      ${marbleOptions(state.settings || {}).length ? `<div class="field" style="margin-top:8px"><label>${t('rf.marble')}</label><select id="rfMarble">
        <option value="">${t('rf.none')}</option>
        ${marbleOptions(state.settings || {}).map((m) => `<option value="${esc(m.key)}" ${((room.finish || {}).marble || '') === m.key ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
      </select></div>` : `<p class="muted" style="font-size:12px;margin:8px 0 0">${t('rf.marbleNone')}</p>`}
    </div>
    <div class="card">
      <h2>${t('room.library')}</h2>
      <div class="row" style="gap:6px;flex-wrap:wrap">
        <div style="flex:1 1 100%"><label>${t('room.putOn')}</label>
          <select id="putWall">${chain.map((d, i) => `<option value="${esc(d.id)}">${t('room.wall')} ${arDigits(i + 1)} · ${arDigits(d.lengthCm)} ${t('unit.cm')}</option>`).join('')}</select>
        </div>
        ${UNIT_LIBRARY.map((k) => `<button type="button" class="btn" data-addunit="${esc(k.key)}" style="flex:1;min-width:104px;height:44px">${esc(k.name)}</button>`).join('')}
      </div>
      <p class="muted" style="font-size:12px;margin:8px 2px 0">${t('room.libraryNote')}</p>
      ${allPlaced(room).length ? `<div style="margin-top:10px">${allPlaced(room).map((p) => {
        const wi = room.walls.findIndex((w) => w.id === p.wallId);
        return `<div style="border-top:1px solid var(--line);padding:8px 0">
          <div class="sum"><span>${esc(p.name)} · ${t('room.wall')} ${arDigits(wi + 1)}</span><b>${arDigits(p.widthCm)}×${arDigits(p.heightCm)} ${t('unit.cm')}</b></div>
          <div class="row" style="gap:6px;margin-top:6px;align-items:flex-end">
            <div style="flex:1"><label>${t('room.width')}</label><input type="text" inputmode="decimal" data-puw="${esc(p.id)}" data-wall="${esc(p.wallId)}" value="${esc(p.widthCm)}"></div>
            <div style="flex:1"><label>${t('room.height')}</label><input type="text" inputmode="decimal" data-puh="${esc(p.id)}" data-wall="${esc(p.wallId)}" value="${esc(p.heightCm)}"></div>
            <div style="flex:1"><label>${t('room.at')}</label><input type="text" inputmode="decimal" data-puo="${esc(p.id)}" data-wall="${esc(p.wallId)}" value="${esc(p.offsetCm)}"></div>
            <button class="btn" type="button" data-delpu="${esc(p.id)}" data-wall="${esc(p.wallId)}">${t('room.remove')}</button>
          </div>
          <div class="row" style="gap:6px;margin-top:6px;align-items:flex-end">
            <div style="flex:1"><label>${t('room.leaves')}</label><input type="text" inputmode="decimal" inputmode="numeric" min="1" max="6" data-puleaves="${esc(p.id)}" data-wall="${esc(p.wallId)}" value="${esc(p.leaves == null ? 2 : p.leaves)}"></div>
            <div style="flex:1"><label>${t('unit.sashes')}</label><input type="text" inputmode="decimal" inputmode="numeric" min="1" max="8" data-pusashes="${esc(p.id)}" data-wall="${esc(p.wallId)}" value="${esc(p.sashes == null ? 1 : p.sashes)}"></div>
            <div style="flex:1"><label>${t('room.glass')}</label><select data-puglass="${esc(p.id)}" data-wall="${esc(p.wallId)}">
              <option value="">${t('room.glassDefault')}</option>
              ${Object.keys((state.settings || {}).glass || {}).map((g) => `<option value="${esc(g)}" ${(p.glass || '') === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
            </select></div>
          </div>
          ${(Number(p.sashes) || 1) > 1 ? `<div style="margin-top:6px"><label>${t('room.glassPerSash')}</label>
            ${Array.from({ length: Math.min(8, Number(p.sashes) || 1) }, (_, i) => `<div class="row" style="gap:6px;margin-top:4px;align-items:center">
              <span class="muted" style="min-width:64px;font-size:12px">${t('room.sashN', { n: arDigits(i + 1) })}</span>
              <select data-puglasssash="${esc(p.id)}|${i}" data-wall="${esc(p.wallId)}" style="flex:1">
                <option value="">${t('room.glassDefault')}</option>
                ${Object.keys((state.settings || {}).glass || {}).map((g) => `<option value="${esc(g)}" ${((p.glassBySash || [])[i] || '') === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
              </select>
            </div>`).join('')}
          </div>` : ''}
          <div style="margin-top:6px"><label>${t('room.openDir')}</label>
            <div class="chips" style="margin-top:4px">
              ${[['right', t('open.right')], ['left', t('open.left')], ['sliding', t('open.sliding')]].map(([k, n]) => `<button type="button" class="chip ${((p.openDir || 'right') === k) ? 'on' : ''}" data-pudir="${esc(p.id)}" data-wall="${esc(p.wallId)}" data-dir="${k}" style="min-height:40px">${esc(n)}</button>`).join('')}
            </div>
          </div>
          <div style="margin-top:6px"><label>${t('room.hinge')}</label>
            <div class="chips" style="margin-top:4px">
              ${[['right', t('open.right')], ['left', t('open.left')]].map(([k, n]) => `<button type="button" class="chip ${((p.hinge || 'right') === k) ? 'on' : ''}" data-puhinge="${esc(p.id)}" data-wall="${esc(p.wallId)}" data-hinge="${k}" style="min-height:40px">${esc(n)}</button>`).join('')}
            </div>
          </div>
          <div style="margin-top:6px"><label>${t('room.finish')}</label>
            <div class="chips" style="margin-top:4px">${allFinishes(state.settings || {}).map((f) => {
              const hex = /^#[0-9a-f]{6}$/i.test(f.hex) ? f.hex : '#cccccc';
              const on = (p.color || '') === f.name;
              return `<button type="button" class="chip ${on ? 'on' : ''}" data-pucol="${esc(p.id)}" data-wall="${esc(p.wallId)}" data-col="${esc(f.name)}" style="min-height:40px"><span class="swatch" style="background:${esc(hex)}"></span>${esc(f.name)}</button>`;
            }).join('')}</div>
          </div>
        </div>`;
      }).join('')}</div>` : `<p class="muted" style="margin-top:8px">${t('room.noUnits')}</p>`}
    </div>
    ${opts.bottomHtml || ''}`;
  const canvas = $('#planCanvas');
  drawPlan(canvas, room);
  const msg = (x) => { const el = $('#roomMsg'); if (el) el.textContent = x; };
  const save = async () => { if (opts.save) await opts.save(room); };
  const rerender = () => rerenderPlan();
  const nameInput = $('#roomName');
  if (nameInput) nameInput.onchange = async () => {
    room.name = nameInput.value.trim() || t('room.untitled');
    await save();
    setHeader(room.name, opts.back || '#/rooms');
  };
  // سحب الزوايا بالإصبع: بنلاقي أقرب زاوية ونحرّكها مع الحيطة اللي بعدها
  let dragIdx = -1;
  const toCm = (ev) => {
    const rect = canvas.getBoundingClientRect();
    const t2 = canvas.__planT || { scale: 1, ox: 0, oy: 0, minX: 0, minY: 0 };
    const px = ev.clientX - rect.left, py = ev.clientY - rect.top;
    return { x: (px - t2.ox) / t2.scale + t2.minX, y: (py - t2.oy) / t2.scale + t2.minY, px, py, t: t2 };
  };
  let unitDrag = null; // سحب وحدة موضوعة (مش زاوية)
  const hitUnit = (c) => {
    for (const w of room.walls) {
      const ax = Number(w.ax), ay = Number(w.ay), bx = Number(w.bx), by = Number(w.by);
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const ux = (bx - ax) / len, uy = (by - ay) / len;
      const rx = c.x - ax, ry = c.y - ay;
      const along = rx * ux + ry * uy;
      const perp = Math.abs(-rx * uy + ry * ux);
      for (const p of w.placed || []) {
        const depth = Number(p.depthCm) || 60;
        if (along >= p.offsetCm - 3 && along <= p.offsetCm + p.widthCm + 3 && perp <= depth + 8) {
          return { wallId: w.id, placedId: p.id, grab: along - p.offsetCm };
        }
      }
    }
    return null;
  };
  let sizeDrag = null; // سحب مقبض مقاس وحدة (عرض/عمق)
  canvas.addEventListener('pointerdown', (e) => {
    const c = toCm(e);
    // أقرب مقبض مقاس في حدود ١٦ بكسل
    let bestH = null, bestHD = 16;
    for (const h of unitHandles(room)) {
      const d = Math.hypot(c.px - (c.t.ox + (h.x - c.t.minX) * c.t.scale), c.py - (c.t.oy + (h.y - c.t.minY) * c.t.scale));
      if (d < bestHD) { bestHD = d; bestH = h; }
    }
    if (bestH) { sizeDrag = bestH; canvas.setPointerCapture(e.pointerId); return; }
    const hit = hitUnit(c);
    if (hit) { unitDrag = hit; canvas.setPointerCapture(e.pointerId); return; }
    let best = -1, bestCornerD = 28;
    room.walls.forEach((w, i) => {
      const d = Math.hypot(c.px - (c.t.ox + (Number(w.ax) - c.t.minX) * c.t.scale), c.py - (c.t.oy + (Number(w.ay) - c.t.minY) * c.t.scale));
      if (d < bestCornerD) { bestCornerD = d; best = i; }
    });
    if (best >= 0) { dragIdx = best; canvas.setPointerCapture(e.pointerId); }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (sizeDrag) {
      const c = toCm(e);
      const wall = room.walls.find((w) => w.id === sizeDrag.wallId);
      if (!wall) return;
      const ax = Number(wall.ax), ay = Number(wall.ay), bx = Number(wall.bx), by = Number(wall.by);
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const ux = (bx - ax) / len, uy = (by - ay) / len;
      const nx = -uy, ny = ux;
      const along = (c.x - ax) * ux + (c.y - ay) * uy;
      const perp = (c.x - ax) * nx + (c.y - ay) * ny;
      const unit = (wall.placed || []).find((p) => p.id === sizeDrag.placedId);
      if (!unit) return;
      let patch = null;
      if (sizeDrag.kind === 'end') {
        patch = { widthCm: Math.round(Math.max(10, Math.min(len - unit.offsetCm, along - unit.offsetCm))) };
      } else if (sizeDrag.kind === 'start') {
        const right = unit.offsetCm + unit.widthCm;
        const off = Math.round(Math.max(0, Math.min(right - 10, along)));
        patch = { offsetCm: off, widthCm: Math.round(right - off) };
      } else {
        patch = { depthCm: Math.round(Math.max(20, Math.min(120, perp))) };
      }
      const res = resizePlaced(wall, sizeDrag.placedId, patch);
      if (res.ok) { setWall(wall.id, res.wall); drawPlan(canvas, room); }
      return;
    }
    if (unitDrag) {
      const c = toCm(e);
      const near = nearestWall(room, c.x, c.y);
      if (!near) return;
      const res = movePlacedToWall(room, unitDrag.placedId, near.wallId, near.atCm - unitDrag.grab);
      if (res.ok) { room.walls = res.walls; drawPlan(canvas, room); }
      return;
    }
    if (dragIdx < 0) return;
    const c = toCm(e);
    const n = room.walls.length;
    const prev = room.walls[(dragIdx - 1 + n) % n];
    const cur = room.walls[dragIdx];
    const nx = Math.round(c.x), ny = Math.round(c.y);
    room.walls = room.walls.map((w, i) => {
      if (i === dragIdx) return { ...w, ax: nx, ay: ny };
      if (w.id === prev.id) return { ...w, bx: nx, by: ny };
      return w;
    });
    drawPlan(canvas, room);
  });
  const endDrag = async () => {
    if (sizeDrag) { sizeDrag = null; await save(); rerender(); return; }
    if (unitDrag) { unitDrag = null; await save(); rerender(); return; }
    if (dragIdx < 0) return;
    dragIdx = -1;
    await save();
    rerender();
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  // مكتبة الوحدات: وضع / تعديل / حذف
  const wallOf = (id) => room.walls.find((w) => w.id === id);
  const setWall = (id, nextWall) => { room.walls = room.walls.map((w) => (w.id === id ? nextWall : w)); };
  const rfMaterial = view().querySelector('#rfMaterial');
  const rfColor = view().querySelector('#rfColor');
  const rfMarble = view().querySelector('#rfMarble');
  const applyFinish = async () => {
    const next = applyRoomFinish(room, {
      material: rfMaterial ? rfMaterial.value : undefined,
      color: rfColor ? rfColor.value : undefined,
      marble: rfMarble ? rfMarble.value : undefined
    });
    room.finish = next.finish;
    room.walls = next.walls;
    await save();
    rerender();
  };
  if (rfMaterial) rfMaterial.onchange = applyFinish;
  if (rfColor) rfColor.onchange = applyFinish;
  if (rfMarble) rfMarble.onchange = applyFinish;
  view().querySelectorAll('[data-addunit]').forEach((b) => {
    b.onclick = async () => {
      const wallId = (view().querySelector('#putWall') || {}).value;
      const f = room.finish || {};
      const res = placeUnit(wallOf(wallId), { kind: b.dataset.addunit, material: f.material, color: f.color, marble: f.marble });
      if (!res.ok) { msg(res.error); return; }
      setWall(wallId, res.wall);
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-delpu]').forEach((b) => {
    b.onclick = async () => {
      setWall(b.dataset.wall, removePlaced(wallOf(b.dataset.wall), b.dataset.delpu));
      await save();
      rerender();
    };
  });
  const applyResize = async (el, field) => {
    const wallId = el.dataset.wall;
    const pid = el.dataset.puw || el.dataset.puh || el.dataset.puo;
    const val = num(el.value);
    const patch = field === 'w' ? { widthCm: val } : field === 'h' ? { heightCm: val } : { offsetCm: val };
    const res = resizePlaced(wallOf(wallId), pid, patch);
    if (!res.ok) { msg(res.error); rerender(); return; }
    setWall(wallId, res.wall);
    await save();
    rerender();
  };
  const placedOf = (el) => {
    const w = room.walls.find((x) => x.id === el.dataset.wall);
    return w && (w.placed || []).find((x) => x.id === el.dataset.puleaves || x.id === el.dataset.puglass || x.id === el.dataset.pudir || x.id === el.dataset.puhinge || x.id === el.dataset.pucol);
  };
  view().querySelectorAll('[data-puleaves]').forEach((el) => {
    el.onchange = async () => {
      const p = placedOf(el);
      if (!p) return;
      p.leaves = Math.max(1, Math.min(6, num(el.value) || 2));
      p.leafWidthsCm = []; // تقسيمة جديدة بالتساوي
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-pusashes]').forEach((el) => {
    el.onchange = async () => {
      const w = room.walls.find((x) => x.id === el.dataset.wall);
      const p = w && (w.placed || []).find((x) => x.id === el.dataset.pusashes);
      if (!p) return;
      p.sashes = Math.max(1, Math.min(8, num(el.value) || 1));
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-opsashes]').forEach((el) => {
    el.onchange = async () => {
      const w = room.walls.find((x) => x.id === el.dataset.wall);
      const o = w && (w.openings || []).find((x) => x.id === el.dataset.opsashes);
      if (!o) return;
      o.sashes = Math.max(1, Math.min(8, num(el.value) || 1));
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-puglasssash]').forEach((el) => {
    el.onchange = async () => {
      const [pid, idx] = String(el.dataset.puglasssash).split('|');
      const w = room.walls.find((x) => x.id === el.dataset.wall);
      const p = w && (w.placed || []).find((x) => x.id === pid);
      if (!p) return;
      // المصفوفة بتتملى كاملة (كل حويز) عشان مايبقاش فيها فراغات
      const n = Math.max(1, Math.min(8, Number(p.sashes) || 1));
      const list = Array.from({ length: n }, (_, i) => (Array.isArray(p.glassBySash) && p.glassBySash[i]) || p.glass || '');
      list[Number(idx)] = el.value;
      p.glassBySash = list;
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-puglass]').forEach((el) => {
    el.onchange = async () => {
      const p = placedOf(el);
      if (!p) return;
      p.glass = el.value;
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-pudir]').forEach((el) => {
    el.onclick = async () => {
      const p = placedOf(el);
      if (!p) return;
      p.openDir = el.dataset.dir;
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-puhinge]').forEach((el) => {
    el.onclick = async () => {
      const p = placedOf(el);
      if (!p) return;
      p.hinge = el.dataset.hinge;
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-opglass]').forEach((el) => {
    el.onchange = async () => {
      const w = room.walls.find((x) => x.id === el.dataset.wall);
      const o = w && (w.openings || []).find((x) => x.id === el.dataset.opglass);
      if (!o) return;
      o.glass = el.value;
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-pucol]').forEach((el) => {
    el.onclick = async () => {
      const w = room.walls.find((x) => x.id === el.dataset.wall);
      const p = w && (w.placed || []).find((x) => x.id === el.dataset.pucol);
      if (!p) return;
      p.color = el.dataset.col;
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-puw]').forEach((el) => { el.onchange = () => applyResize(el, 'w'); });
  view().querySelectorAll('[data-puh]').forEach((el) => { el.onchange = () => applyResize(el, 'h'); });
  view().querySelectorAll('[data-puo]').forEach((el) => { el.onchange = () => applyResize(el, 'o'); });
  view().querySelectorAll('[data-walllen]').forEach((el) => {
    el.onchange = async () => {
      const next = setWallLength(room, el.dataset.walllen, num(el.value));
      Object.assign(room, next);
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-wallang]').forEach((el) => {
    el.onchange = async () => {
      const next = setCornerAngle(room, el.dataset.wallang, num(el.value));
      Object.assign(room, next);
      await save();
      rerender();
    };
  });
  view().querySelectorAll('[data-addop]').forEach((b) => {
    b.onclick = async () => {
      const wallId = b.dataset.addop;
      const wall = room.walls.find((w) => w.id === wallId);
      const kind = (view().querySelector(`[data-opkind="${wallId}"]`) || {}).value || 'window';
      const w = num((view().querySelector(`[data-opw="${wallId}"]`) || {}).value) || 120;
      const h = num((view().querySelector(`[data-oph="${wallId}"]`) || {}).value) || 140;
      const res = addOpening(wall, { kind, widthCm: w, heightCm: h, offsetCm: 0 });
      if (!res.ok) { msg(res.error); return; }
      room.walls = room.walls.map((x) => (x.id === wallId ? res.wall : x));
      await save();
      rerender();
    };
  });

  if (typeof opts.afterRender === 'function') opts.afterRender();
}


/** مقابض الوحدة على المسقط (بالمقاسات الحقيقية): طرفي العرض + مقبض العمق. */
function unitHandles(room) {
  const out = [];
  for (const w of room.walls || []) {
    const ax = Number(w.ax), ay = Number(w.ay), bx = Number(w.bx), by = Number(w.by);
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len, uy = (by - ay) / len;   // اتجاه الحيطة
    const nx = -uy, ny = ux;                             // ناحية جوّه الأوضة (نفس اتجاه الرسم)
    for (const p of w.placed || []) {
      const depth = Number(p.depthCm) || 60;
      const at = (along, perp) => ({ x: ax + ux * along + nx * perp, y: ay + uy * along + ny * perp });
      const s0 = at(p.offsetCm, depth / 2);
      const s1 = at(p.offsetCm + p.widthCm, depth / 2);
      const sd = at(p.offsetCm + p.widthCm / 2, depth);
      out.push({ kind: 'start', wallId: w.id, placedId: p.id, x: s0.x, y: s0.y });
      out.push({ kind: 'end', wallId: w.id, placedId: p.id, x: s1.x, y: s1.y });
      out.push({ kind: 'depth', wallId: w.id, placedId: p.id, x: sd.x, y: sd.y });
    }
  }
  return out;
}

/** رسم المسقط: الحيطان بمقياسها، وسلسلة المقاسات، والفتحات. */
function drawPlan(canvas, room) {
  if (!canvas) return;
  const cssW = canvas.clientWidth || 320, cssH = canvas.clientHeight || 260;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  const pts = (room.walls || []).map((w) => ({ x: Number(w.ax), y: Number(w.ay) }));
  if (!pts.length) return;
  const minX = Math.min(...pts.map((p) => p.x)), maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y)), maxY = Math.max(...pts.map((p) => p.y));
  const pad = 56; // مكان لخطوط المقاسات والأرقام برّه الرسم
  const scale = Math.min((cssW - pad * 2) / Math.max(maxX - minX, 1), (cssH - pad * 2) / Math.max(maxY - minY, 1));
  const ox = pad + ((cssW - pad * 2) - (maxX - minX) * scale) / 2;
  const oy = pad + ((cssH - pad * 2) - (maxY - minY) * scale) / 2;
  const X = (v) => ox + (v - minX) * scale;
  const Y = (v) => oy + (v - minY) * scale;
  ctx.strokeStyle = '#123f3a'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath();
  room.walls.forEach((w, i) => { const x = X(Number(w.ax)), y = Y(Number(w.ay)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.closePath(); ctx.stroke();
  // الفتحات: خط أزرق على الحيطة
  ctx.lineWidth = 6; ctx.strokeStyle = '#2f6f9f';
  for (const w of room.walls) {
    const len = wallLengthCm(w) || 1;
    for (const o of w.openings || []) {
      const t0 = o.offsetCm / len, t1 = (o.offsetCm + o.widthCm) / len;
      ctx.beginPath();
      ctx.moveTo(X(Number(w.ax) + (Number(w.bx) - Number(w.ax)) * t0), Y(Number(w.ay) + (Number(w.by) - Number(w.ay)) * t0));
      ctx.lineTo(X(Number(w.ax) + (Number(w.bx) - Number(w.ax)) * t1), Y(Number(w.ay) + (Number(w.by) - Number(w.ay)) * t1));
      ctx.stroke();
    }
  }
  // سلسلة المقاسات: خط قياس برّه الحيطة، بعلامات على الطرفين، والرقم فوقه
  const cxm = pts.reduce((a, p) => a + p.x, 0) / pts.length;
  const cym = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  ctx.font = '600 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const w of room.walls) {
    const ax = X(Number(w.ax)), ay = Y(Number(w.ay)), bx = X(Number(w.bx)), by = Y(Number(w.by));
    const mxCm = (Number(w.ax) + Number(w.bx)) / 2, myCm = (Number(w.ay) + Number(w.by)) / 2;
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    // اتجاه برّه الأوضة
    let nx = -dy / len, ny = dx / len;
    if ((mxCm - cxm) * nx + (myCm - cym) * ny < 0) { nx = -nx; ny = -ny; }
    const off = 20;
    const x1 = ax + nx * off, y1 = ay + ny * off, x2 = bx + nx * off, y2 = by + ny * off;
    ctx.strokeStyle = 'rgba(18,63,58,.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    // علامات الطرفين
    ctx.beginPath(); ctx.moveTo(x1 - ny * 4, y1 + nx * 4); ctx.lineTo(x1 + ny * 4, y1 - nx * 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2 - ny * 4, y2 + nx * 4); ctx.lineTo(x2 + ny * 4, y2 - nx * 4); ctx.stroke();
    // الرقم
    const label = `${arDigits(wallLengthCm(w))}`;
    const lx = (x1 + x2) / 2 + nx * 11, ly = (y1 + y2) / 2 + ny * 11;
    const tw = ctx.measureText(label).width + 10;
    ctx.fillStyle = 'rgba(244,241,234,.95)';
    ctx.fillRect(lx - tw / 2, ly - 9, tw, 18);
    ctx.fillStyle = '#123f3a';
    ctx.fillText(label, lx, ly);
  }
  // الزوايا عند كل نقطة (لما تبقى مش ٩٠)
  ctx.font = '11px system-ui'; ctx.fillStyle = '#5c6f6c';
  room.walls.forEach((w, i) => {
    const prev = room.walls[(i - 1 + room.walls.length) % room.walls.length];
    const a1 = Math.atan2(Number(w.by) - Number(w.ay), Number(w.bx) - Number(w.ax));
    const a0 = Math.atan2(Number(w.ay) - Number(prev.ay), Number(w.ax) - Number(prev.ax));
    let deg = ((a1 - a0) * 180) / Math.PI;
    deg = ((deg % 360) + 360) % 360;
    if (Math.abs(deg - 90) < 0.6) return;
    ctx.fillText(`${arDigits(Math.round(deg))}°`, X(Number(w.ax)) + 14, Y(Number(w.ay)) + 12);
  });
  // الوحدات الموضوعة: مستطيل بمساحتها الحقيقية على الحيطة
  // تسميات ظهرت خلاص — عشان ما تتراكبش (ومعاها مربعات المقابض، التسمية ما تقعدش فوق مقبض)
  const placedLabels = unitHandles(room).map((h) => ({ x: X(h.x) - 5, y: Y(h.y) - 5, w: 10, h: 10 }));
  for (const w of room.walls) {
    const len = wallLengthCm(w) || 1;
    for (const p of w.placed || []) {
      const t0 = p.offsetCm / len, t1 = (p.offsetCm + p.widthCm) / len;
      const ax = X(Number(w.ax)), ay = Y(Number(w.ay)), bx = X(Number(w.bx)), by = Y(Number(w.by));
      const x0 = ax + (bx - ax) * t0, y0 = ay + (by - ay) * t0;
      const x1 = ax + (bx - ax) * t1, y1 = ay + (by - ay) * t1;
      // عمق الوحدة الحقيقي بنفس مقياس الرسم — الوحدة بتترسم بحجمها، مش شريط ثابت
      const th = Math.max(6, (Number(p.depthCm) || 60) * scale);
      ctx.strokeStyle = 'rgba(18,63,58,.9)'; ctx.lineWidth = 2;
      ctx.fillStyle = p.tier === 'wall_low' ? 'rgba(47,111,159,.32)' : 'rgba(18,63,58,.26)';
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
      ctx.lineTo(x1 + (-(by - ay) / len) * th, y1 + ((bx - ax) / len) * th);
      ctx.lineTo(x0 + (-(by - ay) / len) * th, y0 + ((bx - ax) / len) * th);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // تقسيمة الدرف: خط على كل حد بين درفتين، وقوس صغير على جهة المفصلة
      {
        const n = Math.max(1, Math.min(6, Number(p.leaves) || 2));
        const widths = (Array.isArray(p.leafWidthsCm) && p.leafWidthsCm.length === n)
          ? (() => { const sum = p.leafWidthsCm.reduce((a, b) => a + Number(b || 0), 0) || 1; return p.leafWidthsCm.map((x) => (Number(x) / sum) * p.widthCm); })()
          : Array.from({ length: n }, () => p.widthCm / n);
        const ux2 = (bx - ax) / len, uy2 = (by - ay) / len;
        const nx2 = -(by - ay) / len, ny2 = (bx - ax) / len;
        let along = Number(p.offsetCm);
        ctx.strokeStyle = 'rgba(18,63,58,.55)'; ctx.lineWidth = 1;
        for (let i = 0; i < n - 1; i++) {
          along += widths[i];
          const t2 = along / len;
          const px = ax + (bx - ax) * t2, py = ay + (by - ay) * t2;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + nx2 * th, py + ny2 * th); ctx.stroke();
        }
        // الحوايز: خط على كل قايم فاصل
        const sashN = Math.max(1, Math.min(8, Number(p.sashes) || 1));
        if (sashN > 1) {
          for (let i = 1; i < sashN; i++) {
            const tt = (Number(p.offsetCm) + (Number(p.widthCm) / sashN) * i) / len;
            const px2 = ax + (bx - ax) * tt, py2 = ay + (by - ay) * tt;
            ctx.strokeStyle = 'rgba(18,63,58,.85)'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(px2, py2); ctx.lineTo(px2 + nx2 * th, py2 + ny2 * th); ctx.stroke();
          }
        }
        // المفصلة: قوس عند الطرف اللي عليه المفصلة
        if (p.openDir !== 'sliding') {
          const hingeLeft = (p.hinge || 'right') !== 'right';
          const hx = hingeLeft ? x0 : x1, hy = hingeLeft ? y0 : y1;
          const spanPx = Math.hypot(x1 - x0, y1 - y0);
          const r = Math.min(18, Math.max(8, (spanPx / Math.max(2, n)) * 0.6));
          ctx.strokeStyle = 'rgba(18,63,58,.7)'; ctx.lineWidth = 1;
          ctx.beginPath();
          const a0 = Math.atan2(ny2, nx2);
          ctx.arc(hx, hy, r, hingeLeft ? a0 : a0 - Math.PI / 2, hingeLeft ? a0 + Math.PI / 2 : a0);
          ctx.stroke();
        }
      }
      // تسمية الوحدة: جوّه المستطيل بهالة بيضا (تتقرا فوق خطوط التقسيمة)، ولو زحمت تنزل صف
      const widthPx = Math.hypot(x1 - x0, y1 - y0);
      const ux = -((by - ay) / len), uy = (bx - ax) / len;
      const nameTxt = `${p.name || ''}`.trim();
      const labelTxt = widthPx >= 62 && nameTxt ? `${nameTxt} ${arDigits(p.widthCm)}` : `${arDigits(p.widthCm)}`;
      ctx.save();
      ctx.font = '700 11px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw2 = ctx.measureText(labelTxt).width + 6;
      // التسمية برّه حد الوحدة بمسافة ثابتة (جوّه الأوضة) — مش فوق خط التقسيمة ولا فوق المقابض
      const gapPx = 14;
      const wx = (bx - ax) / len, wy = (by - ay) / len; // اتجاه عرض الوحدة
      const cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2;
      const shiftPx = tw2 / 2 + 12;
      const spots = [[0, th + gapPx], [shiftPx, th + gapPx], [-shiftPx, th + gapPx], [0, th + gapPx + 15], [shiftPx, th + gapPx + 15], [-shiftPx, th + gapPx + 15], [0, th + gapPx + 30]];
      let lx2 = cxm + ux * (th + gapPx), ly2 = cym + uy * (th + gapPx);
      for (const [along, inward] of spots) {
        lx2 = cxm + wx * along + ux * inward;
        ly2 = cym + wy * along + uy * inward;
        const box = { x: lx2 - tw2 / 2, y: ly2 - 8, w: tw2, h: 16 };
        const clash = placedLabels.some((b) => !(box.x + box.w < b.x || box.x > b.x + b.w || box.y + box.h < b.y || box.y > b.y + b.h));
        if (!clash) break;
      }
      placedLabels.push({ x: lx2 - tw2 / 2, y: ly2 - 8, w: tw2, h: 16 });
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.strokeText(labelTxt, lx2, ly2);
      ctx.fillStyle = '#123f3a';
      ctx.fillText(labelTxt, lx2, ly2);
      ctx.restore();
    }
  }
  // مقابض المقاس: مربعات صغيرة على طرفي الوحدة ومقبض العمق
  for (const h of unitHandles(room)) {
    const hx = X(h.x), hy = Y(h.y);
    ctx.fillStyle = '#f4f1ea'; ctx.strokeStyle = '#123f3a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.rect(hx - 4, hy - 4, 8, 8); ctx.fill(); ctx.stroke();
  }
  // تحويل الشاشة للسنتيمتر (للسحب)
  canvas.__planT = { scale, ox, oy, minX, minY };
}

function viewArcs() {
  setHeader('الأقواس والدورانات', '#/shop');
  const S = state.settings;
  const st = state.arcState || (state.arcState = { W: 2000, H: 800, pieces: 2, thickness: 6 });
  const unit = archUnit({ W: st.W, H: st.H, pieces: st.pieces, glassThicknessMm: st.thickness }, S);
  view().innerHTML = `
    <div class="card">
      <h2>فتحة مقوّسة</h2>
      <p class="muted">من عرض الفتحة (الوتر) وارتفاع القوس بنحسب نصف القطر والزاوية وطول القوس — هندسة دايرة معروفة، مش رقم من عندنا.</p>
      <div class="row">
        <div style="flex:1"><label>عرض الفتحة (مم)</label><input id="arcW" type="text" inputmode="decimal" value="${esc(st.W)}"></div>
        <div style="flex:1"><label>ارتفاع القوس (مم)</label><input id="arcH" type="text" inputmode="decimal" value="${esc(st.H)}"></div>
      </div>
      <div class="row">
        <div style="flex:1"><label>عدد القطع في القوس</label><input id="arcPieces" type="text" inputmode="decimal" inputmode="numeric" value="${esc(st.pieces)}"></div>
        <div style="flex:1"><label>سماكة الزجاج (مم)</label><input id="arcTh" type="text" inputmode="decimal" value="${esc(st.thickness)}"></div>
      </div>
      <button class="btn primary block" id="arcGo" style="margin-top:8px">احسب</button>
    </div>
    ${unit.ok ? `<div class="card">
      <h2>الناتج</h2>
      <div class="sum"><span>نصف القطر</span><b>${esc(unit.arc.radiusMm)} مم</b></div>
      <div class="sum"><span>الزاوية</span><span>${esc(unit.arc.angleDeg)}°</span></div>
      <div class="sum"><span>طول القوس المفرود</span><b>${esc(unit.arc.arcLengthMm)} مم (${esc(Math.round(unit.arc.arcLengthMm / 10))} سم)</b></div>
      <div class="sum"><span>طول القوس للقطعة الواحدة</span><span>${esc(Math.round(unit.perPieceArcMm / 10))} سم</span></div>
      <div class="sum"><span>زاوية القص لكل طرف</span><span>${esc(unit.cut.cutEachEndDeg)}°</span></div>
    </div>
    <div class="card">
      <h2>القطاع المطلوب قبل الدرفلة</h2>
      ${unit.roll.neededMm != null
        ? `<div class="sum"><span>طول القوس</span><span>${esc(Math.round(unit.roll.arcLengthMm / 10))} سم</span></div>
           <div class="sum"><span>هدر الدرفلة (${esc(unit.roll.wastePct)}٪)</span><span>${esc(Math.round(unit.roll.wasteMm / 10))} سم</span></div>
           <div class="sum"><span>أطراف الربط</span><span>${esc(Math.round(unit.roll.endsMm / 10))} سم</span></div>
           <div class="sum" style="font-weight:700"><span>المطلوب</span><span>${esc(Math.round(unit.roll.neededMm / 10))} سم</span></div>`
        : `<p class="muted">${esc(unit.roll.note)} — سجّل نسبة هدر الدرفلة من الإعدادات.</p>`}
    </div>
    <div class="card">
      <h2>الزجاج المنحني</h2>
      ${unit.glass.ok == null ? `<p class="muted">${esc(unit.glass.reason)}</p>` : unit.glass.checks.map((c) => `<div class="sum"><span>${esc(c.rule)} (${esc(c.limit)})</span><span style="color:${c.pass ? 'var(--ok)' : 'var(--accent)'}">${esc(c.value)} · ${c.pass ? 'ماشي' : 'بره الحد'}</span></div>`).join('')}
    </div>` : `<div class="card"><p class="muted">${esc(unit.reason || 'المقاسات مش مكتملة')}</p></div>`}
    <div class="card">
      <h2>إعدادات القوس</h2>
      <div class="row">
        <div style="flex:1"><label>هدر الدرفلة ٪</label><input id="arcWaste" type="text" inputmode="decimal" value="${esc((S.rolling || {}).wastePct != null ? S.rolling.wastePct : '')}"></div>
        <div style="flex:1"><label>أطراف الربط (مم)</label><input id="arcEnds" type="text" inputmode="decimal" value="${esc((S.rolling || {}).endsMm != null ? S.rolling.endsMm : 0)}"></div>
      </div>
      <div class="row">
        <div style="flex:1"><label>أقل نصف قطر للزجاج (مم)</label><input id="arcMinR" type="text" inputmode="decimal" value="${esc((S.curvedGlass || {}).minRadiusMm != null ? S.curvedGlass.minRadiusMm : '')}" placeholder="من كتالوج المورد"></div>
        <div style="flex:1"><label>أكبر سماكة (مم)</label><input id="arcMaxT" type="text" inputmode="decimal" value="${esc((S.curvedGlass || {}).maxThicknessMm != null ? S.curvedGlass.maxThicknessMm : '')}" placeholder="من كتالوج المورد"></div>
      </div>
      <button class="btn block" id="arcSave" style="margin-top:8px">حفظ الإعدادات</button>
      <p class="muted" style="font-size:12px">حدود الزجاج المنحني بتتسجل من كتالوج المورد — البرنامج ما بيخترعش حدود.</p>
    </div>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#arcGo').onclick = () => {
    st.W = num(root.querySelector('#arcW').value) || 0;
    st.H = num(root.querySelector('#arcH').value) || 0;
    st.pieces = num(root.querySelector('#arcPieces').value) || 1;
    st.thickness = num(root.querySelector('#arcTh').value) || 0;
    viewArcs();
  };
  root.querySelector('#arcSave').onclick = async () => {
    const waste = root.querySelector('#arcWaste').value;
    const ends = root.querySelector('#arcEnds').value;
    const minR = root.querySelector('#arcMinR').value;
    const maxT = root.querySelector('#arcMaxT').value;
    state.settings.rolling = { wastePct: waste === '' ? null : Number(waste), endsMm: Number(ends) || 0 };
    state.settings.curvedGlass = { minRadiusMm: minR === '' ? null : Number(minR), maxThicknessMm: maxT === '' ? null : Number(maxT) };
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast('اتحفظ');
    viewArcs();
  };
}
// ===== تقرير الهالك =====
function viewWaste() {
  setHeader('تقرير الهالك', '#/reports');
  const S = state.settings;
  const from = state.wasteFrom || `${todayISO().slice(0, 7)}-01`;
  const to = state.wasteTo || todayISO();
  const orders = (state.orders || []).filter((o) => (!from || String(o.date) >= from) && (!to || String(o.date) <= to));
  const rows = [];
  for (const o of orders) {
    try {
      const rep = materialsOf(o).report;
      const cm = cutMap(rep, {
        kerfMm: (S.bar || {}).kerfMm, endTrimMm: (S.bar || {}).endTrimMm, minOffcutMm: (S.bar || {}).minOffcutMm
      });
      const groups = [];
      const byGroup = new Map();
      for (const b of cm.bars || []) {
        const key = b.group || '';
        if (!byGroup.has(key)) byGroup.set(key, []);
        byGroup.get(key).push(b);
      }
      for (const [key, bars] of byGroup) {
        // نفس مفتاح خريطة القص (psName) — كان label فبيطلع «—» على طول والقطاع واللون مش بيتفصلوا
        const g = (rep.groups || []).find((x) => `${x.psName || x.label} · ${x.roleName}${x.color ? ' · ' + x.color : ''}` === key
          || `${x.label} · ${x.roleName}${x.color ? ' · ' + x.color : ''}` === key) || {};
        groups.push({ profileSystem: g.profileSystem || g.psId || '', color: g.color || '', bars });
      }
      rows.push({ orderId: o.id, label: o.label || o.id, date: o.date, groups });
    } catch (e) { void e; }
  }
  const rep = wasteReport(rows, { from: from || undefined, to: to || undefined });
  const pScrap = paintingScrap(state.paintings || [], state.paintingReturns || [], { from: from || undefined, to: to || undefined });
  view().innerHTML = `
    <div class="card">
      <h2>الهالك</h2>
      <p class="muted">من خريطة القص نفسها. البواقي الصالحة (≥ الحد) مش هالك — بترجع مخزون. الهالك = اللي مش هينفع تاني.</p>
      <div class="row">
        <div style="flex:1"><label>من</label>${dmyField('wsFrom', esc(from), { target: '#wsFrom' })}<input id="wsFrom" type="hidden" value="${esc(from)}"></div>
        <div style="flex:1"><label>إلى</label>${dmyField('wsTo', esc(to), { target: '#wsTo' })}<input id="wsTo" type="hidden" value="${esc(to)}"></div>
      </div>
      <div class="sum"><span>أوامر</span><span>${esc(rep.totals.orders)}</span></div>
      <div class="sum"><span>أعواد</span><span>${esc(rep.totals.bars)}</span></div>
      <div class="sum"><span>هالك</span><b>${esc(Math.round(rep.totals.wasteMm / 10))} سم · ${esc(rep.totals.wastePct)}٪</b></div>
      <div class="sum"><span>بواقي صالحة</span><span>${esc(Math.round(rep.totals.reusableMm / 10))} سم</span></div>
    </div>
    <div class="card">
      <h2>${esc(t('waste.paintTitle'))}</h2>
      <p class="muted">${esc(t('waste.paintNote'))}</p>
      <div class="sum"><span>${esc(t('waste.paintBars'))}</span><b>${esc(pScrap.bars)}</b></div>
      <div class="sum"><span>${esc(t('waste.paintValue'))}</span><b>${pScrap.value == null ? esc(t('common.notRecorded')) : egp(pScrap.value)}</b></div>
      ${pScrap.missingPrice ? `<div class="muted">${esc(t('waste.paintMissing'))}</div>` : ''}
    </div>
    <div class="card">
      <h2>بالقطاع واللون</h2>
      ${rep.groups.length ? rep.groups.map((g) => `<div class="sum"><span>${esc((S.profileSystems[g.profileSystem] || {}).name || g.profileSystem || '—')}${g.color ? ' · ' + esc(g.color) : ''}</span><span>${esc(Math.round(g.wasteMm / 10))} سم · ${esc(g.wastePct)}٪</span></div>`).join('') : '<p class="muted">مفيش بيانات.</p>'}
    </div>
    <div class="card">
      <h2>بالأمر (الأسوأ الأول)</h2>
      ${rep.byOrder.length ? rep.byOrder.slice(0, 20).map((o) => `<div class="sum"><span>${esc(o.label)} · ${esc(arDate(o.date))}</span><span>${esc(Math.round(o.wasteMm / 10))} سم · ${esc(o.wastePct)}٪</span></div>`).join('') : '<p class="muted">مفيش أوامر في الفترة.</p>'}
    </div>
    <button class="btn block" id="wsPrint">طباعة</button>
    <div style="height:12px"></div>`;
  const root = view();
  root.querySelector('#wsFrom').onchange = (e) => { state.wasteFrom = e.target.value; viewWaste(); };
  root.querySelector('#wsTo').onchange = (e) => { state.wasteTo = e.target.value; viewWaste(); };
  root.querySelector('#wsPrint').onclick = () => window.print();
}
// ===== طباعة بالبراند: عرض سعر وأمر تشغيل =====
function openPrintDoc(doc, extra = null) {
  const root = document.createElement('div');
  root.id = 'printHost';
  const extras = (Array.isArray(extra) ? extra : extra ? [extra] : []).filter(Boolean);
  root.innerHTML = doc.html + extras.map((x) => `<div style="page-break-before:always"></div>${x.html}`).join('');
  document.body.appendChild(root);
  const style = document.createElement('style');
  style.id = 'printStyle';
  // الورقة بتاخد الشاشة كلها — شريط التصميم وشريط التنقل بيتخفوا في المعاينة والطباعة
  style.textContent = '@media print{body>*{display:none!important}#printHost{display:block!important}@page{size:A4;margin:12mm}}'
    + '#printHost{position:fixed;inset:0;z-index:9999;overflow:auto;background:#fff;padding:12px}'
    + '#printHost ~ *{display:none!important}'
    + '.d3bar,.tabs,#tabs,#adSlot,header,.topbar{display:none!important}';
  document.head.appendChild(style);
  // الصور (المسقط والمجسم) data URL جوه الصفحة: بنستنى تتحمّل قبل ما نطبع
  const imgs = [...root.querySelectorAll('img')];
  Promise.all(imgs.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.onload = im.onerror = r; }))))
    .then(() => setTimeout(() => {
      window.print();
      setTimeout(() => { root.remove(); style.remove(); }, 500);
    }, 120));
}

function viewPrintDoc(orderId, kind) {
  const order = orderForDoc(orderId);
  if (!order) { toast('الأمر مش موجود'); location.hash = '#/orders'; return; }
  const S = state.settings;
  const customer = order.customer || {};
  const units = order.units || [];
  const quotes = versionsOf(orderId, state.quotes || []);
  const st = quoteStatus(quotes);
  const approved = st.approved;
  // لغة المستند: بتختار لكل مستند لوحده، وأول مرة بتاخد لغة البرنامج
  const docLang = state.docLang || getLang();
  const tl = (k) => t(k, null, docLang);
  // المستند المطبوع بيتعرض بعملة الأمر نفسه — رقم قديم ما ياخدش عملة الورشة الحالية
  const egp = (n, c2) => egpIn(order, n, c2 === undefined ? docLang : c2);
  setHeader(kind === 'workorder' ? 'أمر تشغيل' : 'عرض سعر مطبوع', order.isDesignQuote ? `#/design/${esc(order.designId)}/quote` : `#/order/${orderId}`);
  let doc = null;
  let quotePricesUnknown = false; // سعر بند مش متسجل → الورقة بتطلع من غير إجمالي
  if (kind === 'workorder') {
    let cut = { rows: [] };
    try {
      const rep = materialsOf(order).report;
      const cm = cutMap(rep, { kerfMm: (S.bar || {}).kerfMm, endTrimMm: (S.bar || {}).endTrimMm, minOffcutMm: (S.bar || {}).minOffcutMm });
      cut = numberedCutList(cm.bars, { trimMm: 0 });
    } catch (e) { void e; }
    doc = printDocument({
      kind: 'workorder',
      settings: S,
      lang: docLang,
      title: tl('doc.workOrder'),
      meta: [
        { label: docLang === 'en' ? 'Order' : 'الأمر', value: order.label || order.id },
        { label: tl('common.customer'), value: customer.name || '' },
        { label: tl('common.date'), value: order.date || '' },
        { label: docLang === 'en' ? 'Due' : 'الوعد', value: (order.production || {}).dueDate || '' },
        // مقاسات الوحدات على أمر الشغل: الصنايعي محتاج مقاس الفتحة، مش أطوال القص بس
        ...(units.length ? [{
          label: tl('doc.sizes'),
          value: units.map((u) => `${u.widthCm != null ? u.widthCm : '—'}×${u.heightCm != null ? u.heightCm : '—'}${Number(u.count) > 1 ? ` ×${u.count}` : ''}`).join('  ·  ')
        }] : [])
      ],
      head: WORK_ORDER_HEAD,
      rows: workOrderRows(cut.rows),
      note: `عدد القطع: ${cut.rows.length}. اتبع الأرقام بالترتيب — كل رقم قطعة على العود المكتوب جانبها.`
    });
  } else {
    const src = approved || st.latest;
    // عرض سعر التصميم من غير نسخة محفوظة: البنود بأسعارها من نفس حساب التصميم
    const designLines = order.isDesignQuote && !src ? (order.lines || []) : [];
    // الأمر العادي: البنود بتقرا السعر المحفوظ على الأمر (إجمالي البند ← سعر المتر × المساحة ← مش متسجل)
    const sheet = !src && !order.isDesignQuote ? quoteSheet(order, {
      nameOf: (u) => u.name || systemName(u.system),
      // العميل الكامل والإعدادات — من غيرهم سطر الضريبة بيحكم على نسخة مختصرة بلا رقم ضريبي
      customer: customerOf(order.customerId) || order.customer || null,
      settings: S
    }) : null;
    const items = (src && src.items) || (designLines.length
      ? designLines.map((l) => ({ name: l.name || systemName(l.system), size: l.size, qty: l.count, pricePerM2: l.missingPrice ? null : l.pricePerM2, total: l.missingPrice ? null : l.total }))
      : (sheet ? sheet.rows : units.map((u) => ({ name: u.name || systemName(u.system), wCm: u.widthCm, hCm: u.heightCm, qty: u.count, total: null }))));
    // لو أي بند سعره مش معروف: مفيش إجمالي خالص، وسطر واحد واضح بدل الأرقام
    quotePricesUnknown = sheet ? sheet.total == null : items.some((it) => it.total == null || it.pricePerM2 == null);
    doc = printDocument({
      kind: 'quote',
      settings: S,
      lang: docLang,
      title: `${tl('doc.quote')}${src ? ` — ${docLang === 'en' ? 'v' : 'نسخة'} ${src.version}` : ''}`,
      meta: [
        { label: tl('common.customer'), value: customer.name || '' },
        { label: tl('common.phone'), value: customer.phone || '' },
        { label: tl('common.date'), value: (src && src.date) || order.date || '' },
        ...(Number(order.deliveryDays) > 0 ? [{ label: docLang === 'en' ? 'Delivery' : 'مدة التنفيذ', value: `${arDigits(Number(order.deliveryDays))} ${docLang === 'en' ? 'days' : 'يوم'}` }] : [])
      ],
      head: [tl('doc.item'), tl('doc.size'), tl('common.count'), tl('doc.pricePerM2'), tl('common.total')],
      // صورة التصميم اللي اتحفظت على الأمر بتطلع في عرض السعر
      images: (order.design && order.design.image) ? [{ src: order.design.image, caption: docLang === 'en' ? 'Design' : 'التصميم', maxHeightMm: 70 }] : [],
      rows: items.map((it) => ({
        cells: [
          it.colour ? `${docItemName(it, docLang) || ''} · ${it.colour}` : (docItemName(it, docLang) || ''),
          it.size || (it.wCm ? `${it.wCm}×${it.hCm}` : ''),
          it.qty || 1,
          it.pricePerM2 != null ? egp(it.pricePerM2, docLang) : '',
          it.total != null ? egp(it.total, docLang) : ''
        ]
      })),
      // مفيش إجمالي لو أي بند سعره مش متسجل — ورقة العميل ما تطلعش بأرقام متضاربة
      totals: quotePricesUnknown ? [] : [
        { label: tl('doc.pricePerM2'), value: src && src.perM2 != null ? egp(src.perM2, docLang) : (order.pricePerM2 ? egp(order.pricePerM2, docLang) : '') },
        { label: tl('inv.discount'), value: Number(order.discountAmount) > 0 ? `− ${egp(order.discountAmount, docLang)}` : '' },
        { label: tl('common.total'), value: sheet ? egp(sheet.total, docLang) : (src && src.total != null ? egp(src.total, docLang) : (order.total ? egp(order.total, docLang) : tl('common.notRecorded'))) },
        ...(((order.instalments || {}).lines || []).map((l) => ({
          label: `${docLang === 'en' ? 'Instalment' : 'قسط'} ${l.no} — ${l.due}`,
          value: egp(l.amount, docLang)
        })))
      ].filter((r) => r.value !== '' && r.value != null),
      note: [
        (src && src.terms) || '',
        (() => {
          try {
            const rate = Number((S.tax || {}).rate != null ? S.tax.rate : ((S.invoice || {}).taxRate));
            // نفس قاعدة الفاتورة: الضريبة بتتطبق على العميل المسجل والورشة المسجلة بس
            const cust = customerOf(order.customerId) || (src && src.customer) || order.customer || {};
            const st = taxApplies({ customer: cust, settings: S });
            if (!(Number.isFinite(rate) && rate > 0)) return '';
            if (!st.applies) return st.reason === 'no-workshop-number'
              ? tl('tax.noWorkshop') : (st.reason === 'customer-not-registered' ? tl('tax.noCustomer') : '');
            return t('tax.notIncluded', { rate: arDigits(rate) }, docLang);
          } catch (e) { return ''; }
        })()
      ].filter(Boolean).join(' · ')
    });
  }
  // ورقة صورة التصميم: مسقط بمقاسات + شكل التصميم — بتطلع مع عرض سعر التصميم دايمًا
  let photoDoc = null;
  if (kind === 'quote' && order.isDesignQuote) {
    const design = (state.designs || []).find((d) => d.id === order.designId);
    if (design) {
      try {
        photoDoc = printDocument({
          kind: 'quote',
          settings: S,
          lang: docLang,
          title: tl('design.photoSheet'),
          meta: [
            { label: tl('common.customer'), value: customer.name || '' },
            { label: tl('design.roomArea'), value: `${arDigits(roomAreaM2(design.room))} ${tl('unit.m2')}` },
            ...(finishLine(design.room) ? [{ label: tl('rf.title'), value: finishLine(design.room) }] : [])
          ],
          head: [],
          rows: [],
          totals: [],
          images: [
            { src: planImage(design, { width: 900, height: 620, fmt: (x) => arDigits(x) }), caption: tl('design.photoPlan'), maxHeightMm: 105 },
            { src: renderImage(design, S, { width: 900, height: 560 }), caption: tl('design.photoRender'), maxHeightMm: 100 }
          ],
          note: tl('design.photoNote')
        });
      } catch (e) { void e; photoDoc = null; }
    }
  }
  // ورقة الزجاج: نوع وسُمك كل حويز، مساحته بالمتر المربع، وسعره — بتطلع مع عرض سعر التصميم
  let glassDoc = null;
  if (kind === 'quote' && order.isDesignQuote) {
    const design = (state.designs || []).find((d) => d.id === order.designId);
    if (design) {
      try {
        const draft = designDraftForOrder(design, S);
        const rep = materialsReport(draft, S);
        const rows = (rep.glass || []).map((g) => ({
          cells: [g.name, `${arDigits(g.qty)}`, `${arDigits(g.areaM2)}`, g.pricePerM2 > 0 ? egp(g.pricePerM2) : tl('design.priceUnknown'), g.cost != null ? egp(g.cost) : tl('design.priceUnknown')]
        }));
        if (rows.length) {
          const total = (rep.glass || []).every((g) => g.cost != null) ? (rep.glass || []).reduce((a, g) => a + g.cost, 0) : null;
          glassDoc = printDocument({
            kind: 'quote', settings: S, lang: docLang,
            title: tl('glass.sheet'),
            meta: [{ label: tl('common.customer'), value: customer.name || '' }, { label: tl('common.date'), value: order.date || '' }],
            head: [tl('glass.type'), tl('glass.pieces'), tl('glass.area'), tl('glass.perM2'), tl('common.total')],
            rows,
            totals: total != null ? [{ label: tl('glass.total'), value: egp(total) }] : [],
            note: tl('glass.note')
          });
        }
      } catch (e) { void e; glassDoc = null; }
    }
  }
  // ورقة المقارنة: بتطلع مع عرض سعر التصميم لما المستخدم يفعّلها
  let altDoc = null;
  if (kind === 'quote' && order.isDesignQuote) {
    const design = (state.designs || []).find((d) => d.id === order.designId);
    const sibs = design ? altSiblings(state.designs || [], design) : [];
    if (design && sibs.length > 1 && sibs.some((d) => d.showComparison)) {
      const cmp = compareAlternatives(state.designs || [], design, S);
      altDoc = printDocument({
        kind: 'quote',
        settings: S,
        lang: docLang,
        title: tl('design.altPaperTitle'),
        meta: [
          { label: tl('common.customer'), value: customer.name || '' },
          { label: tl('common.date'), value: order.date || '' }
        ],
        head: [tl('design.altPaperAlt'), tl('design.altPaperArea'), tl('design.altPaperTotal'), tl('design.altPaperDiff')],
        rows: comparisonPaperRows(cmp, { arDigits, egp, m2Label: tl('unit.m2'), baseLabel: tl('design.altBase') }),
        totals: [],
        note: tl('design.altPaperNote')
      });
    }
  }
  view().innerHTML = `
    <div class="card no-print">
      <h2>معاينة الطباعة</h2>
      <p class="muted">اللوجو والبيانات من الإعدادات. لو مفيش لوجو مرفوع، المستند بيطلع بالاسم بس.</p>
      <div class="row" style="margin-bottom:8px">
        <button class="btn" type="button" id="docLangAr" style="flex:1;${docLang === 'ar' ? 'font-weight:700' : ''}">عربي</button>
        <button class="btn" type="button" id="docLangEn" style="flex:1;${docLang === 'en' ? 'font-weight:700' : ''}">English</button>
      </div>
    </div>
    <div class="card" id="docPaper" style="border-radius:8px;background:#fff">${doc.html}</div>
    ${photoDoc ? `<div class="card" id="docPaperPhoto" style="border-radius:8px;background:#fff;margin-top:10px">${photoDoc.html}</div>` : ''}
    ${glassDoc ? `<div class="card" id="docPaperGlass" style="border-radius:8px;background:#fff;margin-top:10px">${glassDoc.html}</div>` : ''}
    ${altDoc ? `<div class="card" id="docPaper2" style="border-radius:8px;background:#fff;margin-top:10px">${altDoc.html}</div>` : ''}
    <button class="btn primary block no-print" id="doPrint">اطبع</button>
    <div class="no-print" style="height:12px"></div>`;
  view().querySelector('#doPrint').onclick = async () => {
    if (quotePricesUnknown && !await confirmSheet(t('doc.printNoPricesAsk'), { okText: t('common.print'), cancelText: t('common.back'), danger: false })) return;
    openPrintDoc(doc, [photoDoc, glassDoc, altDoc].filter(Boolean));
  };
  view().querySelector('#docLangAr').onclick = () => { state.docLang = 'ar'; viewPrintDoc(orderId, kind); };
  view().querySelector('#docLangEn').onclick = () => { state.docLang = 'en'; viewPrintDoc(orderId, kind); };
}

// ===== إعدادات البراند =====
function brandingCard() {
  const S = state.settings;
  const b = S.branding || {};
  return `<div class="card" id="brandCard">
    <h2>البراند والطباعة</h2>
    <div class="sum"><span>اللوجو</span><span>${b.logo ? 'مرفوع' : 'مش مرفوع'}</span></div>
    <div class="field"><label>لوجو الورشة (PNG/JPG، أقل من ٣٠٠ كيلو)</label><input id="logoFile" type="file" accept="image/*"></div>
    ${b.logo ? `<img src="${esc(b.logo)}" alt="logo" style="height:60px;object-fit:contain;margin-bottom:8px">` : ''}
    <div class="field"><label>عنوان الورشة (بيظهر في الترويسة)</label><input id="brandAddr" value="${esc(b.address || '')}"></div>
    <div class="field"><label>سطر أسفل المستند</label><input id="brandFooter" value="${esc(b.footer || '')}" placeholder="مثال: الأسعار سارية ١٥ يوم"></div>
    <div class="field"><label>قالب عرض السعر</label><select id="tplQuote">
      ${TEMPLATES.map((t) => `<option value="${esc(t.key)}" ${((b.templates || {}).quote || 'classic') === t.key ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
    </select></div>
    <div class="field"><label>قالب أمر التشغيل</label><select id="tplWork">
      ${TEMPLATES.map((t) => `<option value="${esc(t.key)}" ${((b.templates || {}).workorder || 'classic') === t.key ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
    </select></div>
    <button class="btn block" id="brandSave">حفظ البراند</button>
  </div>`;
}

function bindBranding() {
  const root = view();
  const card = root.querySelector('#brandCard');
  if (!card) return;
  const file = root.querySelector('#logoFile');
  if (file) file.onchange = () => {
    const f = file.files && file.files[0];
    if (!f) return;
    const chk = checkLogoFile(f);
    if (!chk.ok) { toast(chk.reason); return; }
    const reader = new FileReader();
    reader.onload = async () => {
      state.settings.branding = { ...(state.settings.branding || {}), logo: String(reader.result) };
      await saveWorkshop();
      await db.saveSettings(state.settings);
      toast('اللوجو اتحفظ');
      viewSettings();
    };
    reader.readAsDataURL(f);
  };
  root.querySelector('#brandSave').onclick = async () => {
    state.settings.branding = {
      ...(state.settings.branding || {}),
      address: root.querySelector('#brandAddr').value,
      footer: root.querySelector('#brandFooter').value,
      templates: { quote: root.querySelector('#tplQuote').value, workorder: root.querySelector('#tplWork').value }
    };
    await saveWorkshop();
    await db.saveSettings(state.settings);
    toast('البراند اتحفظ');
    viewSettings();
  };
}


// ===== المعاينة الميدانية: قياس الفتحة على الطبيعة =====
// القياس بيتسجل جانب الأمر، والأمر (ومعه القص والسعر) مش بيتغيّر غير بزرار «طبّق».
function viewOrderField(id) {
  const order = state.orders.find((o) => o.id === id);
  if (!order) { location.hash = '#/orders'; return; }
  setHeader(t('field.title'), `#/order/${id}`);
  const units = order.units || [];
  const prog = fieldProgress(order, {});
  view().innerHTML = `
    <div class="card">
      <div class="sum"><span>${t('field.progress', { n: prog.measured, total: prog.total })}</span><b>${pctLabel(prog.total ? (prog.measured / prog.total) * 100 : 0)}</b></div>
      <p class="muted" style="margin:8px 0 0;font-size:12px">${t('field.sub')}</p>
    </div>
    ${units.length ? units.map((u, i) => {
      const key = fieldKey(u, i);
      const rec = fieldRecord(order, key);
      const warn = sizeWarning(u, rec);
      const design = sizeLabel(u.widthCm, u.heightCm) || t('common.notRecorded');
      const stateLine = warn
        ? (warn.level === 'warn' ? t('field.diff', { mm: warn.diffMm }) : t('field.match'))
        : t('field.notMeasured');
      const stateColor = warn && warn.level === 'warn' ? 'var(--accent)' : (warn ? 'var(--ok)' : 'var(--muted)');
      return `<div class="card">
        <h2>${esc(u.name || t('field.unit', { n: i + 1 }))}</h2>
        <div class="muted" style="font-size:12px">${t('field.design')}: ${esc(design)}</div>
        <div class="row" style="margin-top:8px">
          <div style="flex:1"><label>${t('field.width')}</label><input data-field-w="${esc(key)}" type="text" inputmode="decimal" value="${rec.wCm ? esc(rec.wCm) : ''}" placeholder="${t('field.typeHint')}"></div>
          <div style="flex:1"><label>${t('field.height')}</label><input data-field-h="${esc(key)}" type="text" inputmode="decimal" value="${rec.hCm ? esc(rec.hCm) : ''}" placeholder="${t('field.typeHint')}"></div>
        </div>
        <div class="field" style="margin-top:8px"><label>${t('field.note')}</label><input data-field-n="${esc(key)}" value="${esc(rec.note || '')}"></div>
        <label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:14px"><input data-field-c="${esc(key)}" type="checkbox" ${rec.checkedAt ? 'checked' : ''} style="width:auto">${t('field.checked')}</label>
        <div style="margin-top:8px;font-size:13px;color:${stateColor}">${stateLine}</div>
      </div>`;
    }).join('') : `<div class="card"><p class="muted">${t('field.empty')}</p></div>`}
    ${units.length ? `<button class="btn primary block" id="fieldApply">${t('field.apply')}</button>` : ''}
    <div style="height:12px"></div>`;

  const saveField = async (key, patch) => {
    const fresh = state.orders.find((o) => o.id === id) || order;
    const next = setField(fresh, key, patch);
    await db.put('orders', next);
    const i = state.orders.findIndex((o) => o.id === id);
    if (i >= 0) state.orders[i] = next;
  };
  const root = view();
  root.querySelectorAll('[data-field-w],[data-field-h],[data-field-n],[data-field-c]').forEach((el) => {
    el.addEventListener('change', async () => {
      const key = el.dataset.fieldW || el.dataset.fieldH || el.dataset.fieldN || el.dataset.fieldC;
      const patch = el.dataset.fieldW ? { wCm: el.value }
        : el.dataset.fieldH ? { hCm: el.value }
          : el.dataset.fieldN ? { note: el.value } : { checked: el.checked };
      await saveField(key, patch);
      toast(t('field.saved'));
      viewOrderField(id);
    });
  });
  const applyBtn = root.querySelector('#fieldApply');
  if (applyBtn) applyBtn.onclick = async () => {
    const fresh = state.orders.find((o) => o.id === id) || order;
    const applied = applyToUnits(fresh);
    if (!applied.changes.length) { toast(t('field.noChanges')); return; }
    // المقاس بيمس الأمتار والسعر: بنعيد الحساب من نفس دالة الأمر، مش بجمع بإيدينا
    const comp = computeOrder(applied.order, state.settings);
    if (comp.error || (comp.problems || []).length) {
      toast(comp.error || t('field.notMeasured'));
      return;
    }
    const merged = { ...applied.order, ...orderRecord(applied.order, comp) };
    const ask = `${t('field.applyAsk', { n: applied.changes.length })}\n${egp(fresh.total)} ← ${egp(merged.total)}`;
    if (!await confirmSheet(ask)) return;
    await db.put('orders', merged);
    const i = state.orders.findIndex((o) => o.id === id);
    if (i >= 0) state.orders[i] = merged;
    toast(t('field.applied', { n: applied.changes.length }));
    viewOrderField(id);
  };
}


// ===== التقسيمات الحرة: أي تقسيم للفتحة — صفوف فوق بعض، كل صف درف أو ثابت =====
let divDraft = null;
function viewOrderDivisions(id) {
  const order = state.orders.find((o) => o.id === id);
  if (!order) { location.hash = '#/orders'; return; }
  // حارس: مسودة قديمة بعدد وحدات مختلف بتترمي وتتبني من جديد — الشاشة ما تقعش أبدًا
  const unitCount = (order.units || []).length;
  if (!divDraft || divDraft.orderId !== id || !Array.isArray(divDraft.units) || divDraft.units.length !== unitCount) {
    divDraft = { orderId: id, units: (order.units || []).map((u) => ({ id: u.id, rows: divisionRows(u) })) };
  }
  setHeader(t('div.title'), `#/order/${id}`);
  const units = order.units || [];
  const draw = () => {
    view().innerHTML = `
      <div class="card">
        <p class="muted" style="margin:0;font-size:12px">${t('div.sub')}</p>
      </div>
      ${units.map((u, i) => {
        const d = divDraft.units[i] || { rows: divisionRows(u) };
        const leaves = d.rows.filter((r) => !r.fixed).reduce((a, r) => a + (Number(r.leaves) || 0), 0);
        return `<div class="card">
          <h2>${esc(u.name || t('field.unit', { n: i + 1 }))}</h2>
          <div class="muted" style="font-size:12px">${t('field.design')}: ${esc(sizeLabel(u.widthCm, u.heightCm) || t('common.notRecorded'))} · ${t('div.leavesTotal', { n: leaves })}</div>
          ${d.rows.map((r, j) => `<div class="row" style="margin-top:8px;align-items:flex-end">
            <div style="width:90px"><label>${t('div.share')}</label><input data-div-share="${i}-${j}" type="text" inputmode="decimal" value="${esc(r.share)}"></div>
            <div style="width:90px"><label>${t('div.leaves')}</label><input data-div-leaves="${i}-${j}" type="text" inputmode="decimal" inputmode="numeric" value="${r.fixed ? 0 : esc(r.leaves)}" ${r.fixed ? 'disabled' : ''}></div>
            <label style="flex:1;display:flex;gap:6px;align-items:center;font-size:13px"><input data-div-fixed="${i}-${j}" type="checkbox" ${r.fixed ? 'checked' : ''} style="width:auto">${t('div.fixed')}</label>
            ${d.rows.length > 1 ? `<button class="btn" data-div-del="${i}-${j}">${t('common.delete')}</button>` : ''}
          </div>`).join('')}
          <div class="row" style="margin-top:8px">
            <button class="btn" data-div-add="${i}">${t('div.addRow')}</button>
          </div>
          <div class="muted" style="margin-top:6px;font-size:12px">${divisionHeights({ ...u, div: d.rows }).map((h, j) => `${t('div.row', { n: j + 1 })}: ${h == null ? t('common.notRecorded') : h + ' ' + t('div.cm')}`).join(' · ')}</div>
        </div>`;
      }).join('')}
      <div class="card" id="sashFixCard" hidden style="border-color:#e0b4b4;background:#fff6f6"></div>
      ${units.length ? `<button class="btn primary block" id="divSave">${t('div.apply')}</button>` : `<div class="card"><p class="muted">${t('field.empty')}</p></div>`}
      <div style="height:12px"></div>`;
    wire();
  };
  const wire = () => {
    const root = view();
    root.querySelectorAll('[data-div-share],[data-div-leaves],[data-div-fixed]').forEach((el) => {
      el.addEventListener('change', () => {
        const [i, j] = (el.dataset.divShare || el.dataset.divLeaves || el.dataset.divFixed).split('-').map(Number);
        const row = divDraft.units[i].rows[j];
        if (el.dataset.divShare) row.share = el.value;
        else if (el.dataset.divLeaves) row.leaves = el.value;
        else row.fixed = el.checked;
        draw();
      });
    });
    root.querySelectorAll('[data-div-add]').forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.divAdd);
        divDraft.units[i].rows.push({ share: 0, leaves: 1, fixed: false });
        draw();
      };
    });
    root.querySelectorAll('[data-div-del]').forEach((b) => {
      b.onclick = () => {
        const [i, j] = b.dataset.divDel.split('-').map(Number);
        divDraft.units[i].rows.splice(j, 1);
        draw();
      };
    });
    const save = root.querySelector('#divSave');
    const applyDivisions = async () => {
      const nextUnits = [];
      const problems = [];
      let fix = null;
      units.forEach((u, i) => {
        const res = setDivisionRows(u, divDraft.units[i].rows);
        res.problems.forEach((p) => {
          if (p === 'leavesVsRecorded' && !fix) fix = { i, u, gap: res.gap };
          else problems.push(`${u.name || t('field.unit', { n: i + 1 })}: ${t('div.p.' + p)}`);
        });
        nextUnits.push(res.unit);
      });
      // رقمين مختلفين لنفس الحقيقة ممنوعين: نوقف ونوري الفرق بالأرقام، والقرار للمستخدم
      if (fix) { showSashFix(fix); return; }
      if (problems.length) { toast(problems[0]); return; }
      const draftOrder = { ...order, units: nextUnits };
      const comp = computeOrder(draftOrder, state.settings);
      if (comp.error || (comp.problems || []).length) { toast(comp.error || t('field.notMeasured')); return; }
      const merged = { ...draftOrder, ...orderRecord(draftOrder, comp) };
      if (!await confirmSheet(`${t('div.applyAsk')}\n${egp(order.total)} ← ${egp(merged.total)}`)) return;
      await db.put('orders', merged);
      const idx = state.orders.findIndex((o) => o.id === id);
      if (idx >= 0) state.orders[idx] = merged;
      divDraft = null;
      toast(t('div.applied'));
      viewOrderDivisions(id);
    };
    const showSashFix = (fix) => {
      const box = root.querySelector('#sashFixCard');
      if (!box) return;
      const { total, recorded, diff } = fix.gap;
      box.hidden = false;
      box.innerHTML = `<h2>${esc(t('div.leavesMismatch'))}</h2>
        <p class="muted" style="margin:0 0 8px">${esc(t('div.leavesGapLine', { a: arDigits(total), b: arDigits(recorded), c: arDigits(Math.abs(diff)) }))}</p>
        <button class="btn primary block" id="sashFixGo">${esc(t('div.leavesFixGo', { n: arDigits(total) }))}</button>
        <p class="muted" style="font-size:12px;margin:8px 2px 0">${esc(t('div.leavesFixNote'))}</p>`;
      // الرسالة لازم تبان في عين المستخدم: نزحلقها له بدل ما يفضل يدوّر تحتها
      box.scrollIntoView({ block: 'nearest' });
      const go = box.querySelector('#sashFixGo');
      if (go) go.onclick = async () => { fix.u.leaves = fix.gap.total; box.hidden = true; await applyDivisions(); };
    };
    if (save) save.onclick = applyDivisions;
  };
  draw();
}


// ===== الأقساط: جدول دفعات بيتحسب من إجمالي الأمر، وحالته من مستندات الدفع =====
function viewOrderInstalments(id) {
  const order = state.orders.find((o) => o.id === id);
  if (!order) { location.hash = '#/orders'; return; }
  setHeader(t('inst.title'), `#/order/${id}`);
  const inv = (state.invoices || []).find((i) => i.orderId === order.id);
  const paid = inv ? paidFromDocs(inv.id, state.payments || []) : 0;
  const saved = order.instalments || null;
  const total = Number(order.total) || 0;
  const draw = (form) => {
    const f = form || {
      count: saved ? saved.lines.length : 3,
      firstDate: (saved && saved.lines[0] && saved.lines[0].due) || todayISO(),
      deposit: saved ? saved.deposit : (Number(order.deposit) || 0),
      every: (saved && saved.every) || 'month',
      everyDays: (saved && saved.everyDays) || 30
    };
    const plan = instalmentPlan({ total, count: f.count, firstDate: f.firstDate, deposit: f.deposit, every: f.every, everyDays: f.everyDays });
    const rows = plan.problems.length ? [] : instalmentStatus(plan, paid, todayISO());
    view().innerHTML = `
      <div class="card">
        <p class="muted" style="margin:0;font-size:12px">${t('inst.sub')}</p>
        <div class="sum"><span>${t('inst.total')}</span><b>${egp(total)}</b></div>
        <div class="row" style="margin-top:8px">
          <div style="flex:1"><label>${t('inst.count')}</label><input id="insCount" type="text" inputmode="decimal" inputmode="numeric" value="${esc(f.count)}"></div>
          <div style="flex:1"><label>${t('inst.first')}</label>${dmyField('insFirst', esc(f.firstDate), { target: '#insFirst' })}<input id="insFirst" type="hidden" value="${esc(f.firstDate)}"></div>
        </div>
        <div class="row" style="margin-top:8px">
          <div style="flex:1"><label>${t('inst.deposit')}</label><input id="insDep" type="text" inputmode="decimal" value="${esc(f.deposit)}"></div>
          <div style="flex:1"><label>${t('inst.every')}</label><select id="insEvery">
            <option value="month" ${f.every === 'month' ? 'selected' : ''}>${t('inst.monthly')}</option>
            <option value="days" ${f.every === 'days' ? 'selected' : ''}>${t('inst.days')}</option>
          </select></div>
          ${f.every === 'days' ? `<div style="width:110px"><label>${t('inst.everyDays')}</label><input id="insDays" type="text" inputmode="decimal" inputmode="numeric" value="${esc(f.everyDays)}"></div>` : ''}
        </div>
        ${plan.problems.length ? `<p class="muted" style="color:var(--accent);font-size:12px">${plan.problems.map((x) => t('inst.p.' + x)).join(' · ')}</p>` : ''}
      </div>
      ${rows.length ? `<div class="card">
        <h2>${t('inst.table')}</h2>
        <div class="sum"><span>${t('inst.total')}</span><b>${egp(planTotal(plan))}</b></div>
        <div class="sum"><span>${t('inst.paid')}</span><span>${egp(paid)}</span></div>
        ${rows.map((l) => `<div class="sum"><span>${t('inst.row', { n: l.no, d: l.due })}</span><span>${egp(l.amount)} · ${t('inst.st.' + l.status)}${l.remaining ? ' · ' + t('inst.left', { v: egp(l.remaining) }) : ''}</span></div>`).join('')}
        <button class="btn primary block" id="insSave" style="margin-top:8px">${t('inst.save')}</button>
      </div>` : ''}
      <div style="height:12px"></div>`;
    const root = view();
    const read = () => ({
      count: num(($('#insCount', root) || {}).value) || 0,
      firstDate: ($('#insFirst', root) || {}).value || '',
      deposit: num(($('#insDep', root) || {}).value) || 0,
      every: ($('#insEvery', root) || {}).value || 'month',
      everyDays: num(($('#insDays', root) || {}).value) || 30
    });
    ['insCount', 'insFirst', 'insDep', 'insEvery', 'insDays'].forEach((k) => {
      const el = root.querySelector('#' + k);
      if (el) el.addEventListener('change', () => draw(read()));
    });
    const save = root.querySelector('#insSave');
    if (save) save.onclick = async () => {
      const f2 = read();
      const p2 = instalmentPlan({ total, count: f2.count, firstDate: f2.firstDate, deposit: f2.deposit, every: f2.every, everyDays: f2.everyDays });
      if (p2.problems.length) { toast(t('inst.p.' + p2.problems[0])); return; }
      if (planTotal(p2) !== total) { toast(t('inst.p.total')); return; }
      const next = { ...order, instalments: { lines: p2.lines, deposit: p2.deposit, every: f2.every, everyDays: f2.everyDays, savedAt: new Date().toISOString() } };
      await db.put('orders', next);
      const i = state.orders.findIndex((o) => o.id === id);
      if (i >= 0) state.orders[i] = next;
      toast(t('inst.saved'));
      viewOrderInstalments(id);
    };
  };
  draw(null);
}


// ===== العملات: الجنيه أساس الحساب، والباقي بسعر تحويل =====
function currenciesCard() {
  const S = state.settings;
  const list = currenciesOf(S);
  return `<div class="card" id="curCard">
    <h2>${t('cur.title')}</h2>
    <p class="muted" style="margin:0 0 8px;font-size:12px">${t('cur.sub')}</p>
    ${list.map((c) => `<div class="row" style="align-items:flex-end;margin-top:6px">
      <div style="flex:1"><label>${esc(c.name)} (${esc(c.code)})</label>
        ${c.base ? `<div class="sum"><span>${t('cur.base')}</span><b>1</b></div>`
          : `<input data-cur="${esc(c.code)}" type="text" inputmode="decimal" value="${esc(c.rate)}">`}
      </div>
    </div>`).join('')}
    <div class="row" style="margin-top:10px">
      <input id="curCode" placeholder="${t('cur.code')}" style="width:90px">
      <input id="curRate" type="text" inputmode="decimal" placeholder="${t('cur.rate')}" style="flex:1">
      <button class="btn" id="curAdd">${t('cur.add')}</button>
    </div>
    <div class="field" style="margin-top:12px"><label>${t('cur.convert')}</label>
      <div class="row">
        <input id="convAmount" type="text" inputmode="decimal" value="100" style="flex:1">
        <select id="convFrom" style="flex:1">${list.map((c) => `<option value="${esc(c.code)}">${esc(c.code)}</option>`).join('')}</select>
        <select id="convTo" style="flex:1">${list.map((c) => `<option value="${esc(c.code)}" ${c.base ? 'selected' : ''}>${esc(c.code)}</option>`).join('')}</select>
      </div>
      <div class="sum" style="margin-top:6px"><span>${t('cur.result')}</span><b id="convOut">—</b></div>
    </div>
  </div>`;
}

function bindCurrencies() {
  const root = view();
  const S = state.settings;
  const calc = () => {
    const amt = num((root.querySelector('#convAmount') || {}).value) || 0;
    const from = (root.querySelector('#convFrom') || {}).value || BASE_CODE;
    const to = (root.querySelector('#convTo') || {}).value || BASE_CODE;
    const base = toBase(amt, from, S);
    const out = base == null ? null : (to === BASE_CODE ? base : fromBase(base, to, S));
    const el = root.querySelector('#convOut');
    if (el) el.textContent = out == null ? t('cur.noRate') : egp(out);
  };
  ['#convAmount', '#convFrom', '#convTo'].forEach((sel) => {
    const el = root.querySelector(sel);
    if (el) el.addEventListener('input', calc);
    if (el) el.addEventListener('change', calc);
  });
  calc();
  root.querySelectorAll('[data-cur]').forEach((el) => {
    el.addEventListener('change', async () => {
      const code = el.dataset.cur;
      S.currencies = currenciesOf(S).map((c) => (c.code === code ? { ...c, rate: num(el.value) || 0 } : c));
      await saveWorkshop();
      await db.saveSettings(S);
      toast(t('cur.saved'));
      viewSettings();
    });
  });
  const add = root.querySelector('#curAdd');
  if (add) add.onclick = async () => {
    const code = String((root.querySelector('#curCode') || {}).value || '').trim().toUpperCase();
    const rate = num((root.querySelector('#curRate') || {}).value) || 0;
    if (!code || code.length > 4) { toast(t('cur.badCode')); return; }
    if (!(rate > 0)) { toast(t('cur.badRate')); return; }
    if (currenciesOf(S).some((c) => c.code === code)) { toast(t('cur.exists')); return; }
    S.currencies = [...currenciesOf(S), { code, name: code, symbol: '', rate }];
    await saveWorkshop();
    await db.saveSettings(S);
    toast(t('cur.added'));
    viewSettings();
  };
}

// سجل الحركة بيتكلم بالأعواد مش بالجنيه، والتاريخ بالشكل اللي مينا بيشوفه في الفواتير
// فلوس بعلامة الطرح الحقيقية — الأقواس عُرف محاسبين ومينا مش محاسب
// egp بقى بيتعامل مع السالب بنفسه (علامة ملزوقة بالرقم) — مفيش دالة تانية
function moneySigned(n) { return egp(n); }
function moveNum(n) {
  const v = Number(n) || 0;
  return v < 0 ? `\u2066−${Math.abs(v)}\u2069` : String(v);
}
function moveQty(n) { return `${moveNum(n)} ${arPlural(n, ['عود', 'عودين', 'أعواد', 'عود'])}`; }
function moveDate(d) {
  const t = String(d || '').split('-');
  return t.length === 3 ? `${t[2]}/${t[1]}/${t[0]}` : '—';
}
function moveTime(t) {
  const p = String(t || '').split(':');
  const H = Number(p[0]);
  if (Number.isNaN(H)) return '';
  const ap = H < 12 ? 'ص' : 'م';
  const h12 = H % 12 === 0 ? 12 : H % 12;
  return `${String(h12).padStart(2, '0')}:${p[1] || '00'} ${ap}`;
}

// فلتر سجل الحركة: النوع + الفترة (الاتنين مع بعض، والرصيد المعروض ما بيتغيّرش)
// اختيار الشهر: قايمة شهور عربية + سنة، بدل خانة المتصفح اللي بتفرض صيغة الجهاز.
// بيكتب نفس الصيغة القديمة (YYYY-MM) في input مخفي بنفس الـid، فالكود ما بيتغيّرش.
const MONTH_NAMES_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

// خانة الوقت: ساعة ودقيقة وصباح/مساء بالعربي، بتكتب 24 ساعة في المخفي.
// خانة المتصفح كانت بتفرض AM/PM على حسب لغة الجهاز.
function timeField(which, value = '', opts = {}) {
  const v = String(value || '');
  const mm = /^(\d{1,2}):(\d{2})/.exec(v);
  const h24 = mm ? Number(mm[1]) : null;
  const mins = mm ? mm[2] : '';
  const ap = h24 == null ? 'ص' : (h24 < 12 ? 'ص' : 'م');
  const h12 = h24 == null ? '' : String(h24 % 12 === 0 ? 12 : h24 % 12).padStart(2, '0');
  const hours = [];
  for (let i = 1; i <= 12; i++) hours.push(String(i).padStart(2, '0'));
  const minutes = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];
  if (mins && !minutes.includes(mins)) minutes.push(mins);
  minutes.sort();
  return `<span class="dmy" data-dmy="${which}"${opts.target ? ` data-target="${esc(opts.target)}"` : ''} data-time style="display:flex;gap:4px;flex:1;min-width:0">
    <select data-hh aria-label="الساعة" style="flex:1;min-width:0">
      <option value="">—</option>
      ${hours.map((h) => `<option value="${h}"${h === h12 ? ' selected' : ''}>${h}</option>`).join('')}
    </select>
    <select data-mm aria-label="الدقيقة" style="flex:1;min-width:0">
      <option value="">—</option>
      ${minutes.map((m2) => `<option value="${m2}"${m2 === mins ? ' selected' : ''}>${m2}</option>`).join('')}
    </select>
    <select data-ap aria-label="صباح أم مساء" style="flex:1;min-width:0">
      <option value="ص"${ap === 'ص' ? ' selected' : ''}>ص</option>
      <option value="م"${ap === 'م' ? ' selected' : ''}>م</option>
    </select>
  </span>`;
}
/** الوقت بصيغة عربية: «٦:٣٠ م» — بياخد 24 ساعة ويرجّع 12 بالعربي. */
function timeLabel(v) {
  const mm = /^(\d{1,2}):(\d{2})/.exec(String(v || ''));
  if (!mm) return '';
  const h = Number(mm[1]);
  const ap = h < 12 ? 'ص' : 'م';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mm[2]} ${ap}`;
}

function monthField(which, value = '', opts = {}) {
  const v = String(value || '').slice(0, 7);
  const y = v.slice(0, 4);
  const m = v.slice(5, 7);
  const thisYear = Number(todayISO().slice(0, 4));
  const years = [];
  for (let i = thisYear - 3; i <= thisYear + 1; i++) years.push(String(i));
  if (y && !years.includes(y)) years.unshift(y);
  return `<span class="dmy" data-dmy="${which}"${opts.target ? ` data-target="${esc(opts.target)}"` : ''} data-month style="display:flex;gap:4px;flex:1;min-width:0">
    <select data-mo aria-label="الشهر" style="flex:1.6;min-width:0">
      ${MONTH_NAMES_AR.map((n, i) => `<option value="${String(i + 1).padStart(2, '0')}"${m === String(i + 1).padStart(2, '0') ? ' selected' : ''}>${n}</option>`).join('')}
    </select>
    <select data-yr aria-label="السنة" style="flex:1;min-width:0">
      ${years.map((yy) => `<option value="${yy}"${yy === (y || String(thisYear)) ? ' selected' : ''}>${yy}</option>`).join('')}
    </select>
  </span>`;
}
/** الشهر بالعربي: «ديسمبر 2026» بدل «12-2026». */
function monthLabel(v) {
  const t = String(v || '').slice(0, 7);
  const i = Number(t.slice(5, 7));
  return MONTH_NAMES_AR[i - 1] ? `${MONTH_NAMES_AR[i - 1]} ${t.slice(0, 4)}` : t;
}

function dmyField(which, iso = '', opts = {}) {
  const p = String(iso || '').split('-');
  const dv = p.length === 3 ? p[2] : '';
  const mv = p.length === 3 ? p[1] : '';
  const yv = p.length === 3 ? p[0] : '';
  return `<span class="dmy" data-dmy="${which}"${opts.target ? ` data-target="${esc(opts.target)}"` : ''} style="display:flex;gap:3px;flex:1;min-width:0">
    <input data-d inputmode="numeric" maxlength="2" placeholder="يوم" aria-label="يوم" value="${esc(dv)}" style="flex:1;min-width:0;padding:5px 2px;text-align:center;font-size:13px">
    <input data-m inputmode="numeric" maxlength="2" placeholder="شهر" aria-label="شهر" value="${esc(mv)}" style="flex:1;min-width:0;padding:5px 2px;text-align:center;font-size:13px">
    <input data-y inputmode="numeric" maxlength="4" placeholder="سنة" aria-label="سنة" value="${esc(yv)}" style="flex:1.4;min-width:0;padding:5px 2px;text-align:center;font-size:13px">
  </span>`;
}
function timeISO(span) {
  if (!span) return '';
  const hh = (span.querySelector('[data-hh]') || {}).value || '';
  const mm = (span.querySelector('[data-mm]') || {}).value || '';
  const ap = (span.querySelector('[data-ap]') || {}).value || 'ص';
  if (!hh || !mm) return '';
  let h = Number(hh) % 12;
  if (ap === 'م') h += 12;
  return `${String(h).padStart(2, '0')}:${mm}`;
}

function monthISO(span) {
  if (!span) return '';
  const mo = (span.querySelector('[data-mo]') || {}).value || '';
  const yr = (span.querySelector('[data-yr]') || {}).value || '';
  return mo && yr ? `${yr}-${mo}` : '';
}

function dmyISO(span) {
  if (!span) return '';
  const d = (span.querySelector('[data-d]') || {}).value || '';
  const m = (span.querySelector('[data-m]') || {}).value || '';
  const y = (span.querySelector('[data-y]') || {}).value || '';
  if (!d || !m || !y || y.length < 4) return '';
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
function applyMoveFilter(box) {
  if (!box) return;
  const type = box.dataset.mtype || 'all';
  const from = dmyISO(box.querySelector('[data-dmy="from"]'));
  const to = dmyISO(box.querySelector('[data-dmy="to"]'));
  for (const row of box.querySelectorAll('.mrow')) {
    const d = row.dataset.mdate || '';
    const okType = type === 'all' || row.dataset.mtype === type;
    const okFrom = !from || !d || d >= from;
    const okTo = !to || !d || d <= to;
    row.style.display = okType && okFrom && okTo ? '' : 'none';
  }
}

// سجل الحركة: فلتر النوع والفترة وطباعة داخل تفاصيل الأرصدة (تفويض عام، مرة واحدة)
for (const ev of ['change', 'input']) {
  document.addEventListener(ev, (e) => {
    const el = e.target instanceof Element ? e.target : null;
    const span = el && el.closest('[data-dmy]');
    if (!span) return;
    if (span.hasAttribute('data-time')) {
      const hid = span.dataset.target ? document.querySelector(span.dataset.target) : null;
      const iso = timeISO(span);
      if (hid && hid.value !== iso) {
        hid.value = iso;
        hid.dispatchEvent(new Event('input', { bubbles: true }));
        hid.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return;
    }
    if (span.hasAttribute('data-month')) {
      const hid = span.dataset.target ? document.querySelector(span.dataset.target) : null;
      const iso = monthISO(span);
      if (hid && hid.value !== iso) {
        hid.value = iso;
        hid.dispatchEvent(new Event('input', { bubbles: true }));
        hid.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return;
    }
    // خانة ليها input مخفي بيتبعت مع الفورم (زي تاريخ التوريد)
    if (span.dataset.target) {
      const hid = document.querySelector(span.dataset.target);
      const iso = dmyISO(span);
      if (hid && hid.value !== iso) {
        hid.value = iso;
        // أي كود مربوط بالخانة القديمة لازم يحس بالتغيير
        hid.dispatchEvent(new Event('input', { bubbles: true }));
        hid.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    applyMoveFilter(el.closest('details'));
  });
}
document.addEventListener('click', (e) => {
  const el = e.target instanceof Element ? e.target : null;
  if (!el) return;
  const f = el.closest('[data-mfilter]');
  if (f) {
    const box = f.closest('details');
    if (box) {
      for (const b of box.querySelectorAll('[data-mfilter]')) b.setAttribute('aria-pressed', String(b === f));
      box.dataset.mtype = f.dataset.mfilter;
      applyMoveFilter(box);
    }
    return;
  }
  const clr = el.closest('[data-mclear]');
  if (clr) {
    const box = clr.closest('details');
    if (box) {
      for (const inp of box.querySelectorAll('[data-dmy] input')) inp.value = '';
      applyMoveFilter(box);
    }
    return;
  }
  const p = el.closest('[data-mprint]');
  if (p) {
    for (const d of document.querySelectorAll('details.moves')) d.open = true;
    window.print();
  }
});

/**
 * طباعة الفاتورة: اختيار مقاس الورق قبل الطباعة.
 * A4 = التصميم العادي. رول ٨٠ مللي = وضع print-receipt (عمود واحد، خط مقروء، بدون رسم)
 * و@page بمقاس الرول، عشان المتصفح ما يصغّرش تصميم A4 على ورق الإيصالات.
 */
function printInvoiceChoice() {
  const sheet = document.createElement('div');
  sheet.className = 'sheet no-print';
  sheet.innerHTML = `<div class="sheetbox">
    <h2 style="margin:0 0 6px">${t('print.paperTitle')}</h2>
    <p class="muted" style="margin:0 0 12px;font-size:13px">${t('print.paperHint')}</p>
    <button class="btn primary block" type="button" data-paper="receipt" style="margin-bottom:8px">${t('print.paperReceipt')}</button>
    <button class="btn block" type="button" data-paper="receipt58" style="margin-bottom:8px">${t('print.paperReceipt58')}</button>
    <button class="btn block" type="button" data-paper="a4" style="margin-bottom:8px">${t('print.paperA4')}</button>
    <button class="btn block" type="button" data-paper="cancel">${t('common.cancel')}</button>
  </div>`;
  document.body.appendChild(sheet);
  sheet.querySelectorAll('[data-paper]').forEach((b) => {
    b.onclick = () => {
      const mode = b.dataset.paper;
      sheet.remove();
      if (mode === 'cancel') return;
      printWithPaper(mode);
    };
  });
}

/** يطبع المستند الحالي بمقاس ورق محدد، وينضّف الحالة بعده. */
function printWithPaper(mode) {
  const receipt = mode === 'receipt' || mode === 'receipt58';
  const narrow = mode === 'receipt58';
  let style = null;
  if (receipt) {
    style = document.createElement('style');
    style.id = 'receiptPageStyle';
    // رول ٥٨ مللي أضيق من ٨٠: هوامش أقل وخط أصغر، وإلا الأرقام بتتقص
    style.textContent = narrow ? '@page { size: 58mm auto; margin: 2mm; }' : '@page { size: 80mm auto; margin: 3mm; }';
    document.head.appendChild(style);
    document.body.classList.add('print-receipt');
    if (narrow) document.body.classList.add('print-receipt-58');
  }
  const cleanup = () => {
    document.body.classList.remove('print-receipt');
    document.body.classList.remove('print-receipt-58');
    const el = document.getElementById('receiptPageStyle');
    if (el) el.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  try { window.print(); } finally { setTimeout(cleanup, 30000); }
}

