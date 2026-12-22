const WEIGHTS = Object.freeze({
  smoking: 20,
  cleanliness: 15,
  sleepSchedule: 15,
  diet: 12,
  drinking: 10,
  guests: 10,
  pets: 8,
  workMode: 5,
  tags: 5,
});

const LABELS = Object.freeze({
  smoking: 'Smoking',
  cleanliness: 'Cleanliness',
  sleepSchedule: 'Sleep Schedule',
  diet: 'Diet',
  drinking: 'Drinking',
  guests: 'Guests',
  pets: 'Pets',
  workMode: 'Work Mode',
  tags: 'Lifestyle Tags',
});

const HUMAN_VALUE = Object.freeze({
  EARLY_BIRD: 'Early Bird',
  FLEXIBLE: 'Flexible',
  NIGHT_OWL: 'Night Owl',
  NO: 'No',
  OCCASIONAL: 'Occasional',
  YES: 'Yes',
  VEG: 'Vegetarian',
  EGGETARIAN: 'Eggetarian',
  NON_VEG: 'Non-Veg',
  VEGAN: 'Vegan',
  NO_PREFERENCE: 'No Preference',
  RELAXED: 'Relaxed',
  MODERATE: 'Moderate',
  HIGH: 'High',
  WFH: 'Work from Home',
  HYBRID: 'Hybrid',
  OFFICE: 'Office',
  STUDENT: 'Student',
  NO_GUESTS: 'No Guests',
  FREQUENT: 'Frequent',
  NO_PETS: 'No Pets',
  PET_FRIENDLY: 'Pet Friendly',
  HAS_PET: 'Has a Pet',
});

function fmt(val) {
  return HUMAN_VALUE[val] ?? String(val ?? 'Not set');
}

function classify(ratio) {
  if (ratio >= 0.8) return 'EXACT';
  if (ratio >= 0.45) return 'COMPATIBLE';
  return 'CONFLICT';
}

function ordinalRatio(order, a, b) {
  const ia = order.indexOf(a);
  const ib = order.indexOf(b);
  if (ia === -1 || ib === -1) return 0.5;
  const diff = Math.abs(ia - ib);
  if (diff === 0) return 1;
  if (diff === 1) return 0.55;
  return 0;
}

const PAIR_RATIOS = {
  sleepSchedule: {
    'EARLY_BIRD|FLEXIBLE': 0.8,
    'FLEXIBLE|NIGHT_OWL': 0.8,
    'EARLY_BIRD|NIGHT_OWL': 0.2,
  },
  diet: {
    'VEG|VEGAN': 0.85,
    'EGGETARIAN|VEG': 0.65,
    'EGGETARIAN|NON_VEG': 0.7,
    'NON_VEG|VEG': 0.35,
    'NON_VEG|VEGAN': 0.2,
    'EGGETARIAN|VEGAN': 0.5,
  },
  pets: {
    'HAS_PET|PET_FRIENDLY': 0.9,
    'NO_PETS|PET_FRIENDLY': 0.55,
    'HAS_PET|NO_PETS': 0,
  },
  workMode: {
    'HYBRID|WFH': 0.8,
    'HYBRID|OFFICE': 0.8,
    'HYBRID|STUDENT': 0.75,
    'OFFICE|WFH': 0.5,
    'STUDENT|WFH': 0.6,
    'OFFICE|STUDENT': 0.55,
  },
};

function pairRatio(key, a, b) {
  if (a === b) return 1;
  if (key === 'diet' && (a === 'NO_PREFERENCE' || b === 'NO_PREFERENCE')) return 1;
  const lookupKey = [a, b].sort().join('|');
  return PAIR_RATIOS[key]?.[lookupKey] ?? 0.5;
}

function buildFactorReason(key, a, b, ratio) {
  if (ratio === 1) {
    if (key === 'diet' && (a === 'NO_PREFERENCE' || b === 'NO_PREFERENCE')) {
      return 'Open diet preference — easy match';
    }
    return `Same ${LABELS[key].toLowerCase()} preference (${fmt(a)})`;
  }
  if (ratio >= 0.45) {
    return `Compatible ${LABELS[key].toLowerCase()} (${fmt(a)} vs ${fmt(b)})`;
  }
  return `Potential mismatch on ${LABELS[key].toLowerCase()} (${fmt(a)} vs ${fmt(b)})`;
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return [...new Set(tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
}

function scoreTags(sourceTagsRaw, targetTagsRaw) {
  const sourceTags = normalizeTags(sourceTagsRaw);
  const targetTags = normalizeTags(targetTagsRaw);
  const targetSet = new Set(targetTags);
  const sharedTags = sourceTags.filter((tag) => targetSet.has(tag));

  let ratio;
  let reason;
  if (sourceTags.length === 0 && targetTags.length === 0) {
    ratio = 0.7;
    reason = 'No lifestyle tags added yet (neutral score)';
  } else if (sourceTags.length === 0 || targetTags.length === 0) {
    ratio = 0.5;
    reason = 'Only one side added lifestyle tags';
  } else {
    const unionSize = new Set([...sourceTags, ...targetTags]).size;
    const jaccard = sharedTags.length / unionSize;
    const overlap = sharedTags.length / Math.min(sourceTags.length, targetTags.length);
    ratio = overlap * 0.6 + jaccard * 0.4;
    reason = sharedTags.length
      ? `${sharedTags.length} shared tag${sharedTags.length > 1 ? 's' : ''}: ${sharedTags.join(', ')}`
      : 'No overlapping lifestyle tags';
  }

  return { ratio, sharedTags, sourceTags, targetTags, reason };
}

function getTier(score) {
  if (score >= 80) return 'HIGH';
  if (score >= 65) return 'GOOD';
  if (score >= 45) return 'MODERATE';
  return 'LOW';
}

function normalizeLifestyle(raw) {
  const src = raw?.toObject?.() ?? raw ?? {};
  return {
    sleepSchedule: src.sleepSchedule || 'FLEXIBLE',
    smoking: src.smoking || 'NO',
    drinking: src.drinking || 'NO',
    diet: src.diet || 'NO_PREFERENCE',
    cleanliness: src.cleanliness || 'MODERATE',
    workMode: src.workMode || 'HYBRID',
    guests: src.guests || 'OCCASIONAL',
    pets: src.pets || 'PET_FRIENDLY',
    tags: normalizeTags(src.tags),
  };
}

/**
 * Computes weighted 0-100% lifestyle compatibility with a human-readable breakdown.
 */
export function computeCompatibility(sourceRaw, targetRaw) {
  const yours = normalizeLifestyle(sourceRaw);
  const theirs = normalizeLifestyle(targetRaw);

  const ordinalOrders = {
    smoking: ['NO', 'OCCASIONAL', 'YES'],
    drinking: ['NO', 'OCCASIONAL', 'YES'],
    cleanliness: ['RELAXED', 'MODERATE', 'HIGH'],
    guests: ['NO_GUESTS', 'OCCASIONAL', 'FREQUENT'],
  };

  const breakdown = [];
  const highlights = [];
  const watchouts = [];
  let totalEarned = 0;

  for (const key of [
    'smoking',
    'cleanliness',
    'sleepSchedule',
    'diet',
    'drinking',
    'guests',
    'pets',
    'workMode',
  ]) {
    const weight = WEIGHTS[key];
    const ratio = ordinalOrders[key]
      ? ordinalRatio(ordinalOrders[key], yours[key], theirs[key])
      : pairRatio(key, yours[key], theirs[key]);
    const earned = Math.round(weight * ratio * 10) / 10;
    const matchLevel = classify(ratio);
    const reason = buildFactorReason(key, yours[key], theirs[key], ratio);

    totalEarned += earned;
    breakdown.push({
      key,
      label: LABELS[key],
      weight,
      earned,
      matchLevel,
      yours: fmt(yours[key]),
      theirs: fmt(theirs[key]),
      reason,
    });

    if (ratio >= 0.85) highlights.push(reason);
    else if (ratio < 0.45) watchouts.push(reason);
  }

  const tagResult = scoreTags(yours.tags, theirs.tags);
  const tagWeight = WEIGHTS.tags;
  const tagEarned = Math.round(tagWeight * tagResult.ratio * 10) / 10;
  totalEarned += tagEarned;

  breakdown.push({
    key: 'tags',
    label: LABELS.tags,
    weight: tagWeight,
    earned: tagEarned,
    matchLevel: classify(tagResult.ratio),
    yours: tagResult.sourceTags.length ? tagResult.sourceTags.join(', ') : 'None',
    theirs: tagResult.targetTags.length ? tagResult.targetTags.join(', ') : 'None',
    reason: tagResult.reason,
  });

  if (tagResult.sharedTags.length > 0) {
    highlights.push(tagResult.reason);
  }

  const score = Math.max(0, Math.min(100, Math.round(totalEarned)));
  const tier = getTier(score);

  let summary;
  if (tier === 'HIGH') {
    summary = 'Strong lifestyle fit — your core daily habits align closely.';
  } else if (tier === 'GOOD') {
    summary = 'Good match — compatible on most essentials with minor differences.';
  } else if (tier === 'MODERATE') {
    summary = 'Moderate match — worth discussing a few house rules upfront.';
  } else {
    summary = 'Low match — several key lifestyle habits differ significantly.';
  }

  return {
    score,
    tier,
    summary,
    highlights: highlights.slice(0, 4),
    watchouts: watchouts.slice(0, 3),
    sharedTags: tagResult.sharedTags,
    breakdown,
  };
}
