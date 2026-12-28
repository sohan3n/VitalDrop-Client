import rawDistricts from "@/data/districts.json";
import rawUpazilas from "@/data/upazilas.json";

export interface District {
  id: string;
  division_id: string;
  name: string;
  bn_name: string;
}

export interface Upazila {
  id: string;
  district_id: string;
  name: string;
  bn_name: string;
}

function unwrapTableData<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) {
    const tableEntry = raw.find(
      (item): item is { type: string; data: T[] } =>
        typeof item === "object" &&
        item !== null &&
        "type" in item &&
        (item as { type: string }).type === "table" &&
        "data" in item &&
        Array.isArray((item as { data: unknown }).data)
    );
    return tableEntry ? tableEntry.data : (raw as T[]);
  }
  return [];
}

export const DISTRICTS: District[] = unwrapTableData<District>(rawDistricts).sort(
  (a, b) => a.name.localeCompare(b.name)
);

export const UPAZILAS: Upazila[] = unwrapTableData<Upazila>(rawUpazilas).sort(
  (a, b) => a.name.localeCompare(b.name)
);

export function getDistrictByName(name: string): District | undefined {
  return DISTRICTS.find((d) => d.name.toLowerCase() === name.toLowerCase());
}

export function getUpazilasByDistrictName(districtName: string): Upazila[] {
  const district = getDistrictByName(districtName);
  if (!district) return [];
  return UPAZILAS.filter((u) => u.district_id === district.id);
}