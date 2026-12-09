import { branchOptions, type BranchId } from "@shared/schoolData";

const BRANCH_STORAGE_KEY = "imperial-selected-branch";

export function getBranchPreference(): BranchId {
  if (typeof window === "undefined") return "matoke";
  const savedBranch = window.localStorage.getItem(BRANCH_STORAGE_KEY);
  return branchOptions.find(branch => branch.id === savedBranch)?.id ?? "matoke";
}

export function saveBranchPreference(branch: BranchId) {
  window.localStorage.setItem(BRANCH_STORAGE_KEY, branch);
}
