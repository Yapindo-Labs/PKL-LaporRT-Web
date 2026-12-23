export interface UserProfileData {
  name: string;
  houseOrUnitLabel: string;
  houseOrUnitValue: string;
  username: string;
  roleLabel: string;
  registeredSince: string;
}

export const WARGA_PROFILE: UserProfileData = {
  name: "Sri Wahyuni",
  houseOrUnitLabel: "Nomor rumah",
  houseOrUnitValue: "B-07",
  username: "sri.wahyuni",
  roleLabel: "Warga",
  registeredSince: "14 Okt 2026",
};

export const ADMIN_PROFILE: UserProfileData = {
  name: "Pak Darmanto",
  houseOrUnitLabel: "Jabatan",
  houseOrUnitValue: "Ketua RT 04",
  username: "pak.darmanto",
  roleLabel: "Admin",
  registeredSince: "10 Okt 2026",
};
