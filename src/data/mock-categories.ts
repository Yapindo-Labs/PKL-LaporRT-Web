export interface CategoryItem {
  id: string;
  name: string;
  isActive: boolean;
}

export const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: "cat-1", name: "Kebersihan", isActive: true },
  { id: "cat-2", name: "Saluran Air", isActive: true },
  { id: "cat-3", name: "Penerangan Jalan", isActive: true },
  { id: "cat-4", name: "Keamanan", isActive: true },
  { id: "cat-5", name: "Fasilitas Umum", isActive: true },
  { id: "cat-6", name: "Banjir Musiman", isActive: false },
];
