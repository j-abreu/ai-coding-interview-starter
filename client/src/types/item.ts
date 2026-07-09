export type ItemStatus = "TODO" | "IN_PROGRESS" | "DONE";

export interface Owner {
  id: string;
  name: string;
  email: string;
}

export interface Item {
  id: string;
  title: string;
  status: ItemStatus;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  owner: Owner;
}
