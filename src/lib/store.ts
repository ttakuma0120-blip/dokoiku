import { useState, useEffect } from 'react';
import type { Facility, CrowdingReport, FacilityAmenities, ChildProfile, ParentReview, AgeGroup, DiaryEntry } from '../types';
import {
  collection, query, where, orderBy, limit, getDocs, addDoc,
  doc, setDoc, onSnapshot, getDoc, writeBatch, Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const PLACES_URL = '/api/places-proxy';

export interface GeoState {
  lat: number | null;
  lng: number | null;
  loading: boolean;
  error: string | null;
  requestLocation: () => void;
}

export function useGeolocation(): GeoState {
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError('位置情報が利用できません');
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setLoading(false);
      },
      () => {
        setError('位置情報の取得に失敗しました');
        setLoading(false);
      },
      { timeout: 10000 }
    );
  };

  return { lat, lng, loading, error, requestLocation };
}

async function upsertPlaces(placeFacilities: object[]) {
  const batch = writeBatch(db);
  for (const f of placeFacilities as Record<string, unknown>[]) {
    if (!f.google_place_id) continue;
    const docRef = doc(db, 'facilities', f.google_place_id as string);
    batch.set(docRef, f, { merge: true });
  }
  await batch.commit();
}

export function useFacilities(lat?: number | null, lng?: number | null, search?: string) {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFacilities = async () => {
      setLoading(true);

      if (search && search.length >= 2) {
        try {
          const res = await fetch(PLACES_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'textsearch', query: search + ' 子供 施設', lat, lng }),
          });
          const { facilities: placeFacilities } = await res.json();
          if (placeFacilities?.length) await upsertPlaces(placeFacilities);
        } catch (_) { /* ignore */ }

        const snapshot = await getDocs(collection(db, 'facilities'));
        const all = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Facility));
        const sq = search.toLowerCase();
        setFacilities(all.filter(f =>
          f.name?.toLowerCase().includes(sq) ||
          (f.address ?? '').toLowerCase().includes(sq) ||
          (f.description ?? '').toLowerCase().includes(sq)
        ));
        setLoading(false);
        return;
      }

      if (lat && lng) {
        try {
          const res = await fetch(PLACES_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'nearby', lat, lng }),
          });
          const { facilities: placeFacilities } = await res.json();
          if (placeFacilities?.length) await upsertPlaces(placeFacilities);
        } catch (_) { /* ignore */ }
      }

      const snapshot = await getDocs(collection(db, 'facilities'));
      let result = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Facility));

      if (lat && lng) {
        result = result
          .map((f) => ({ ...f, _dist: f.lat && f.lng ? haversine(lat, lng, f.lat, f.lng) : Infinity }))
          .sort((a, b) => (a as unknown as { _dist: number })._dist - (b as unknown as { _dist: number })._dist)
          .map(({ _dist: _, ...f }) => f as Facility);
      }
      setFacilities(result);
      setLoading(false);
    };

    fetchFacilities();
  }, [lat, lng, search]);

  return { facilities, loading };
}

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  return haversine(lat1, lng1, lat2, lng2);
}

export function useReports(facilityId: string) {
  const [reports, setReports] = useState<CrowdingReport[]>([]);

  useEffect(() => {
    if (!facilityId || facilityId === 'undefined') return;
    const q = query(
      collection(db, 'crowding_reports'),
      where('facility_id', '==', facilityId),
      orderBy('created_at', 'desc'),
      limit(3)
    );
    const unsubscribe = onSnapshot(q, (snap) => {
      setReports(snap.docs.map(d => ({ id: d.id, ...d.data() } as CrowdingReport)));
    });
    return unsubscribe;
  }, [facilityId]);

  const addReport = async (level: CrowdingReport['level'], comment: string) => {
    await addDoc(collection(db, 'crowding_reports'), {
      facility_id: facilityId,
      level,
      comment,
      created_at: Timestamp.now().toDate().toISOString(),
    });
  };

  return { reports, addReport };
}

export function useLatestLevel(facilityId: string) {
  const [level, setLevel] = useState<CrowdingReport['level'] | null>(null);

  useEffect(() => {
    if (!facilityId || facilityId === 'undefined') return;
    const q = query(
      collection(db, 'crowding_reports'),
      where('facility_id', '==', facilityId),
      orderBy('created_at', 'desc'),
      limit(1)
    );
    getDocs(q).then((snap) => {
      if (!snap.empty) setLevel(snap.docs[0].data().level as CrowdingReport['level']);
    });
  }, [facilityId]);

  return level;
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('favorites') ?? '[]'); } catch { return []; }
  });

  const toggle = (id: string) => {
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      localStorage.setItem('favorites', JSON.stringify(next));
      return next;
    });
  };

  return { favorites, toggle, isFavorite: (id: string) => favorites.includes(id) };
}

export function useChildProfile() {
  const [profile, setProfile] = useState<ChildProfile | null>(() => {
    try { return JSON.parse(localStorage.getItem('childProfile') ?? 'null'); } catch { return null; }
  });

  const saveProfile = (p: ChildProfile) => {
    localStorage.setItem('childProfile', JSON.stringify(p));
    setProfile(p);
  };

  const clearProfile = () => {
    localStorage.removeItem('childProfile');
    setProfile(null);
  };

  const ageMonths = profile
    ? Math.floor((Date.now() - new Date(profile.birthday).getTime()) / (1000 * 60 * 60 * 24 * 30.44))
    : null;

  const ageGroup: AgeGroup | null = ageMonths === null ? null
    : ageMonths < 12  ? 'baby'
    : ageMonths < 36  ? 'toddler'
    : ageMonths < 72  ? 'preschool'
    : 'school';

  const ageLabel = ageMonths === null ? null
    : ageMonths < 12  ? `${ageMonths}ヶ月`
    : `${Math.floor(ageMonths / 12)}歳${ageMonths % 12 > 0 ? `${ageMonths % 12}ヶ月` : ''}`;

  return { profile, ageMonths, ageGroup, ageLabel, saveProfile, clearProfile };
}

export function useParentReviews(facilityId: string) {
  const [reviews, setReviews] = useState<ParentReview[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    if (!facilityId || facilityId === 'undefined') return;
    const q = query(
      collection(db, 'parent_reviews'),
      where('facility_id', '==', facilityId),
      orderBy('created_at', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    setReviews(snap.docs.map(d => ({ id: d.id, ...d.data() } as ParentReview)));
    setLoading(false);
  };

  useEffect(() => { fetchReviews(); }, [facilityId]);

  const addReview = async (childAgeMonths: number, tags: string[], comment: string) => {
    await addDoc(collection(db, 'parent_reviews'), {
      facility_id: facilityId,
      child_age_months: childAgeMonths,
      tags,
      comment,
      created_at: Timestamp.now().toDate().toISOString(),
    });
    await fetchReviews();
  };

  const tagCounts: Record<string, number> = {};
  for (const r of reviews) {
    for (const t of r.tags) {
      tagCounts[t] = (tagCounts[t] ?? 0) + 1;
    }
  }

  const ageDistribution: Record<AgeGroup, number> = { baby: 0, toddler: 0, preschool: 0, school: 0 };
  for (const r of reviews) {
    const m = r.child_age_months;
    const g: AgeGroup = m < 12 ? 'baby' : m < 36 ? 'toddler' : m < 72 ? 'preschool' : 'school';
    ageDistribution[g]++;
  }

  return { reviews, loading, addReview, tagCounts, ageDistribution };
}

export function useDiary() {
  const [entries, setEntries] = useState<DiaryEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem('diary') ?? '[]'); } catch { return []; }
  });

  const save = (next: DiaryEntry[]) => {
    localStorage.setItem('diary', JSON.stringify(next));
    setEntries(next);
  };

  const addEntry = (entry: Omit<DiaryEntry, 'id' | 'createdAt'>) => {
    const next = [
      { ...entry, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
      ...entries,
    ];
    save(next);
  };

  const deleteEntry = (id: string) => {
    save(entries.filter(e => e.id !== id));
  };

  return { entries, addEntry, deleteEntry };
}

export function useAmenities(facilityId: string) {
  const [amenities, setAmenities] = useState<FacilityAmenities | null>(null);

  const fetch_ = async () => {
    if (!facilityId || facilityId === 'undefined') return;
    const snap = await getDoc(doc(db, 'facility_amenities', facilityId));
    setAmenities(snap.exists() ? ({ id: snap.id, ...snap.data() } as FacilityAmenities) : null);
  };

  useEffect(() => { fetch_(); }, [facilityId]);

  const saveAmenities = async (values: Omit<FacilityAmenities, 'id' | 'facility_id'>) => {
    await setDoc(doc(db, 'facility_amenities', facilityId), { facility_id: facilityId, ...values }, { merge: true });
    await fetch_();
  };

  return { amenities, saveAmenities };
}
