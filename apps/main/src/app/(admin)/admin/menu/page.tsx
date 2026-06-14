"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { ROUTES } from "@/common/constants/routes";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Spinner } from "@/components/ui/spinner";
import type { MenuItemStatus } from "@/common/types";

interface Category {
  id: string;
  name: string;
  sortOrder: number;
  _count?: number;
}

interface Variant {
  id: string;
  name: string;
  priceModifier: string;
}

interface Extra {
  id: string;
  name: string;
  price: string;
}

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: string;
  status: MenuItemStatus;
  categoryId: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isSoldOut: boolean;
  dietaryTags: string[];
  availableFrom: string | null;
  availableTo: string | null;
  variants: Variant[];
  extras: Extra[];
  _orderCount?: number;
}

const DIETARY_OPTIONS: { value: string; label: string; icon: string }[] = [
  { value: "vegan", label: "Vegan", icon: "🌱" },
  { value: "vegetarian", label: "Vegetarian", icon: "🥦" },
  { value: "gluten-free", label: "Gluten-free", icon: "🌾" },
  { value: "dairy-free", label: "Dairy-free", icon: "🥛" },
  { value: "spicy", label: "Spicy", icon: "🌶️" },
  { value: "nuts", label: "Contains nuts", icon: "🥜" },
  { value: "halal", label: "Halal", icon: "✓" },
  { value: "popular", label: "Popular", icon: "⭐" },
];

const STATUS_COLORS = {
  live: "ok" as const,
  draft: "default" as const,
  paused: "warn" as const,
};

export default function MenuPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [deleteTargetCat, setDeleteTargetCat] = useState<Category | null>(null);
  const [deleteTargetItem, setDeleteTargetItem] = useState<MenuItem | null>(null);

  // Category form
  const [newCatName, setNewCatName] = useState("");
  const [showNewCat, setShowNewCat] = useState(false);

  // Item editor state
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editStatus, setEditStatus] = useState<MenuItemStatus>("live");
  const [editCategoryId, setEditCategoryId] = useState<string>("");
  const [editImageUrl, setEditImageUrl] = useState<string | null>(null);
  const [editDietaryTags, setEditDietaryTags] = useState<string[]>([]);
  const [editAvailableFrom, setEditAvailableFrom] = useState<string>("");
  const [editAvailableTo,   setEditAvailableTo]   = useState<string>("");
  const [editDirty, setEditDirty] = useState(false);

  // Variant / extras modal
  const [newVariantName, setNewVariantName] = useState("");
  const [newVariantPrice, setNewVariantPrice] = useState("0");
  const [newExtraName, setNewExtraName] = useState("");
  const [newExtraPrice, setNewExtraPrice] = useState("0");

  // Image upload
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageEnhanced, setImageEnhanced] = useState(false);

  // Hover tracking for category row actions
  const [hoveredCatId, setHoveredCatId] = useState<string | null>(null);
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !selectedItemId) return;
    setUploadingImage(true);
    setImageEnhanced(false);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json() as { url?: string; enhanced?: boolean };
      if (data.url) {
        setEditImageUrl(data.url);
        setEditDirty(true);
        setImageEnhanced(data.enhanced ?? false);
      }
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  const { data: categories = [], isLoading: catsLoading } = useQuery<Category[]>({
    queryKey: QUERY_KEYS.MENU.CATEGORIES,
    queryFn: async () => {
      const { data } = await api.get<{ categories: Category[] }>("/menu/categories");
      return data.categories;
    },
  });

  const { data: items = [], isLoading: itemsLoading } = useQuery<MenuItem[]>({
    queryKey: QUERY_KEYS.MENU.ITEMS,
    queryFn: async () => {
      const { data } = await api.get<{ items: MenuItem[] }>("/menu/items");
      return data.items;
    },
  });

  const filteredItems = items.filter((item) => {
    const matchesCat = !selectedCategoryId || item.categoryId === selectedCategoryId;
    const matchesSearch = !search || item.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const selectedItem = items.find((i) => i.id === selectedItemId) || null;

  function selectItem(item: MenuItem) {
    setSelectedItemId(item.id);
    setEditName(item.name);
    setEditDescription(item.description || "");
    setEditPrice(item.price);
    setEditStatus(item.status);
    setEditCategoryId(item.categoryId || "");
    setEditImageUrl(item.imageUrl);
    setEditDietaryTags(item.dietaryTags || []);
    setEditAvailableFrom(item.availableFrom ?? "");
    setEditAvailableTo(item.availableTo ?? "");
    setEditDirty(false);
  }

  const createCategory = useMutation({
    mutationFn: async (name: string) => {
      await api.post("/menu/categories", { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MENU.CATEGORIES });
      setNewCatName("");
      setShowNewCat(false);
    },
  });

  const deleteCategory = useMutation<void, Error, string>({
    mutationFn: async (id: string) => {
      await api.delete(`/menu/categories/${id}`);
    },
    onSuccess: (_data, id) => {
      if (selectedCategoryId === id) setSelectedCategoryId(null);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MENU.CATEGORIES });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MENU.ITEMS });
      setDeleteTargetCat(null);
    },
  });

  const reorderCategories = useMutation<void, Error, string[]>({
    mutationFn: async (ids: string[]) => {
      await api.put("/menu/categories/reorder", { ids });
    },
    onMutate: async (ids: string[]) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.MENU.CATEGORIES });
      const prev = queryClient.getQueryData<Category[]>(QUERY_KEYS.MENU.CATEGORIES);
      queryClient.setQueryData<Category[]>(QUERY_KEYS.MENU.CATEGORIES, (old = []) => {
        const map = new Map(old.map((c) => [c.id, c]));
        return ids.map((id, i) => ({ ...map.get(id)!, sortOrder: i }));
      });
      return { prev };
    },
    onError: (_err, _ids, ctx) => {
      const context = ctx as { prev?: Category[] } | undefined;
      if (context?.prev) queryClient.setQueryData(QUERY_KEYS.MENU.CATEGORIES, context.prev);
    },
  });

  const reorderItems = useMutation<void, Error, string[]>({
    mutationFn: async (ids: string[]) => {
      await api.put("/menu/items/reorder", { ids });
    },
    onMutate: async (ids: string[]) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.MENU.ITEMS });
      const prev = queryClient.getQueryData<MenuItem[]>(QUERY_KEYS.MENU.ITEMS);
      queryClient.setQueryData<MenuItem[]>(QUERY_KEYS.MENU.ITEMS, (old = []) => {
        const map = new Map(old.map((it) => [it.id, it]));
        return ids.map((id, i) => ({ ...map.get(id)!, sortOrder: i }));
      });
      return { prev };
    },
    onError: (_err, _ids, ctx) => {
      const context = ctx as { prev?: MenuItem[] } | undefined;
      if (context?.prev) queryClient.setQueryData(QUERY_KEYS.MENU.ITEMS, context.prev);
    },
  });

  function moveCat(catId: string, dir: -1 | 1) {
    const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = sorted.findIndex((c) => c.id === catId);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const newOrder = [...sorted];
    [newOrder[idx], newOrder[target]] = [newOrder[target], newOrder[idx]];
    reorderCategories.mutate(newOrder.map((c) => c.id));
  }

  function moveItem(itemId: string, dir: -1 | 1) {
    const scopedItems = filteredItems;
    const idx = scopedItems.findIndex((it) => it.id === itemId);
    const target = idx + dir;
    if (target < 0 || target >= scopedItems.length) return;
    // Build full reordered list: swap the two within the visible scope, keep others by their current order
    const allSorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
    const scopedIds = new Set(scopedItems.map((it) => it.id));
    const newScoped = [...scopedItems];
    [newScoped[idx], newScoped[target]] = [newScoped[target], newScoped[idx]];
    let scopedIdx = 0;
    const newAll = allSorted.map((it) => {
      if (scopedIds.has(it.id)) return newScoped[scopedIdx++];
      return it;
    });
    reorderItems.mutate(newAll.map((it) => it.id));
  }

  const createItem = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<{ item: MenuItem }>("/menu/items", {
        name: "New item",
        price: "0",
        categoryId: selectedCategoryId,
        status: "draft",
      });
      return data.item;
    },
    onSuccess: (item) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MENU.ITEMS });
      selectItem(item);
    },
  });

  const updateItem = useMutation({
    mutationFn: async () => {
      if (!selectedItemId) return;
      await api.patch(`/menu/items/${selectedItemId}`, {
        name: editName,
        description: editDescription,
        price: editPrice,
        status: editStatus,
        categoryId: editCategoryId || null,
        imageUrl: editImageUrl,
        dietaryTags: editDietaryTags,
        availableFrom: editAvailableFrom || null,
        availableTo:   editAvailableTo   || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MENU.ITEMS });
      setEditDirty(false);
    },
  });

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/menu/items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MENU.ITEMS });
      setSelectedItemId(null);
      setDeleteTargetItem(null);
    },
  });

  const toggleSoldOut = useMutation<void, Error, { id: string; isSoldOut: boolean }>({
    mutationFn: async ({ id, isSoldOut }) => {
      await api.patch(`/menu/items/${id}`, { isSoldOut });
    },
    onMutate: async ({ id, isSoldOut }) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.MENU.ITEMS });
      const prev = queryClient.getQueryData<MenuItem[]>(QUERY_KEYS.MENU.ITEMS);
      queryClient.setQueryData<MenuItem[]>(QUERY_KEYS.MENU.ITEMS, (old = []) =>
        old.map((it) => (it.id === id ? { ...it, isSoldOut } : it))
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      const context = ctx as { prev?: MenuItem[] } | undefined;
      if (context?.prev) queryClient.setQueryData(QUERY_KEYS.MENU.ITEMS, context.prev);
    },
  });

  const addVariant = useMutation({
    mutationFn: async () => {
      if (!selectedItemId) return;
      await api.post(`/menu/items/${selectedItemId}/variants`, {
        name: newVariantName,
        priceModifier: newVariantPrice,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MENU.ITEMS });
      setNewVariantName("");
      setNewVariantPrice("0");
    },
  });

  const removeVariant = useMutation({
    mutationFn: async ({ itemId, variantId }: { itemId: string; variantId: string }) => {
      await api.delete(`/menu/items/${itemId}/variants/${variantId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MENU.ITEMS }),
  });

  const addExtra = useMutation({
    mutationFn: async () => {
      if (!selectedItemId) return;
      await api.post(`/menu/items/${selectedItemId}/extras`, {
        name: newExtraName,
        price: newExtraPrice,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MENU.ITEMS });
      setNewExtraName("");
      setNewExtraPrice("0");
    },
  });

  const removeExtra = useMutation({
    mutationFn: async ({ itemId, extraId }: { itemId: string; extraId: string }) => {
      await api.delete(`/menu/items/${itemId}/extras/${extraId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MENU.ITEMS }),
  });

  const catItemCounts = items.reduce((acc, item) => {
    if (item.categoryId) acc[item.categoryId] = (acc[item.categoryId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "var(--bg)" }}>
      {/* Topbar */}
      <div
        className="page-topbar"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 28px",
          borderBottom: "1px solid var(--hairline)",
          flexShrink: 0,
        }}
      >
        <div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 32, margin: 0, lineHeight: 1 }}>Menu</h1>
          <div style={{ fontSize: 13, color: "var(--fg-3)", marginTop: 4 }}>
            {items.length} items across {categories.length} categories
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Button variant="default" size="sm" onClick={() => router.push(ROUTES.ADMIN.MENU_IMPORT)}>
            🤖 Import with AI
          </Button>
          <Button variant="default" size="sm" onClick={() => createItem.mutate()}>
            <Icon name="plus" size={14} />
            New item
          </Button>
        </div>
      </div>

      {/* 3-column layout */}
      <div
        className="menu-3col"
        style={{
          flex: 1,
          display: "grid",
          minHeight: 0,
        }}
      >
        {/* Categories */}
        <div
          className="menu-cats-col"
          style={{
            borderRight: "1px solid var(--hairline)",
            padding: "16px 12px",
            overflow: "auto",
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: "var(--fg-3)",
              padding: "4px 8px 8px",
              letterSpacing: "0.12em",
              fontFamily: "var(--font-mono)",
            }}
          >
            CATEGORIES
          </div>

          <div
            onClick={() => setSelectedCategoryId(null)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "8px 10px",
              borderRadius: "var(--r-sm)",
              fontSize: 13,
              background: !selectedCategoryId ? "var(--surface)" : "transparent",
              border: !selectedCategoryId ? "1px solid var(--hairline)" : "1px solid transparent",
              cursor: "pointer",
              marginBottom: 2,
            }}
          >
            <span style={{ fontWeight: !selectedCategoryId ? 500 : 400 }}>All items</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)" }}>
              {items.length}
            </span>
          </div>

          {catsLoading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "4px 0" }}>
              {[80, 65, 90, 55, 75].map((w, i) => (
                <Skeleton key={i} width={`${w}%`} height={34} radius="var(--r-sm)" />
              ))}
            </div>
          ) : (
            [...categories].sort((a, b) => a.sortOrder - b.sortOrder).map((cat, idx, sorted) => (
              <div
                key={cat.id}
                onMouseEnter={() => setHoveredCatId(cat.id)}
                onMouseLeave={() => setHoveredCatId(null)}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "6px 6px 6px 10px",
                  borderRadius: "var(--r-sm)",
                  fontSize: 13,
                  background: selectedCategoryId === cat.id ? "var(--surface)" : "transparent",
                  border: selectedCategoryId === cat.id ? "1px solid var(--hairline)" : "1px solid transparent",
                  cursor: "pointer",
                  marginBottom: 2,
                  gap: 4,
                }}
              >
                <span
                  onClick={() => setSelectedCategoryId(cat.id)}
                  style={{ fontWeight: selectedCategoryId === cat.id ? 500 : 400, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                >
                  {cat.name}
                </span>

                {hoveredCatId === cat.id ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 2, flexShrink: 0 }}>
                    <button
                      onClick={(e) => { e.stopPropagation(); moveCat(cat.id, -1); }}
                      disabled={idx === 0}
                      style={{ padding: 3, borderRadius: 4, border: "none", background: "transparent", cursor: idx === 0 ? "default" : "pointer", color: idx === 0 ? "var(--fg-4)" : "var(--fg-2)", lineHeight: 1 }}
                      title="Move up"
                    >
                      <Icon name="chevron-up" size={12} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); moveCat(cat.id, 1); }}
                      disabled={idx === sorted.length - 1}
                      style={{ padding: 3, borderRadius: 4, border: "none", background: "transparent", cursor: idx === sorted.length - 1 ? "default" : "pointer", color: idx === sorted.length - 1 ? "var(--fg-4)" : "var(--fg-2)", lineHeight: 1 }}
                      title="Move down"
                    >
                      <Icon name="chevron-down" size={12} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTargetCat(cat);
                      }}
                      disabled={deleteCategory.isPending && deleteTargetCat?.id === cat.id}
                      style={{ padding: 3, borderRadius: 4, border: "none", background: "transparent", cursor: (deleteCategory.isPending && deleteTargetCat?.id === cat.id) ? "not-allowed" : "pointer", color: "var(--danger)", lineHeight: 1 }}
                      title="Delete category"
                    >
                      {deleteCategory.isPending && deleteTargetCat?.id === cat.id ? <Spinner size={12} /> : <Icon name="trash" size={12} />}
                    </button>
                  </div>
                ) : (
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", flexShrink: 0 }}>
                    {catItemCounts[cat.id] || 0}
                  </span>
                )}
              </div>
            ))
          )}

          {showNewCat ? (
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
              <Input
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Category name"
                style={{ fontSize: 12 }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newCatName.trim()) createCategory.mutate(newCatName.trim());
                  if (e.key === "Escape") setShowNewCat(false);
                }}
                autoFocus
              />
              <div style={{ display: "flex", gap: 4 }}>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => newCatName.trim() && createCategory.mutate(newCatName.trim())}
                  disabled={createCategory.isPending}
                  style={{ flex: 1, fontSize: 11 }}
                >
                  {createCategory.isPending ? <Spinner size={12} /> : "Add"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowNewCat(false)}
                  style={{ fontSize: 11 }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowNewCat(true)}
              style={{
                width: "100%",
                justifyContent: "flex-start",
                marginTop: 8,
                fontSize: 12,
                color: "var(--fg-3)",
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 10px",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                borderRadius: "var(--r-sm)",
              }}
            >
              <Icon name="plus" size={13} /> Add category
            </button>
          )}
        </div>

        {/* Item list */}
        <div style={{ overflow: "auto", display: "flex", flexDirection: "column" }}>
          <div
            style={{
              padding: "12px 20px",
              display: "flex",
              gap: 8,
              alignItems: "center",
              borderBottom: "1px solid var(--hairline)",
              flexShrink: 0,
              flexWrap: "wrap",
            }}
          >
            <div style={{ flex: 1, position: "relative", minWidth: 120 }}>
              <Icon
                name="search"
                size={14}
                style={{
                  position: "absolute",
                  left: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--fg-3)",
                }}
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search items…"
                style={{ paddingLeft: 34, fontSize: 13 }}
              />
            </div>
            {/* Mobile-only category filter */}
            <div className="show-mobile-block" style={{ flexShrink: 0 }}>
              <Select
                value={selectedCategoryId || ""}
                onChange={(e) => setSelectedCategoryId(e.target.value || null)}
                style={{ fontSize: 12, padding: "8px 12px" }}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </div>
          </div>

          {itemsLoading ? (
            <div style={{ flex: 1 }}>
              {/* Table header skeleton */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 80px 80px 56px",
                  padding: "10px 20px",
                  borderBottom: "1px solid var(--hairline)",
                  gap: 8,
                }}
              >
                {[60, 40, 50, 0].map((w, i) => (
                  w > 0 ? <Skeleton key={i} width={w} height={11} radius="var(--r-sm)" /> : <span key={i} />
                ))}
              </div>
              {/* Row skeletons */}
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 80px 80px 56px",
                    padding: "12px 20px",
                    borderBottom: "1px solid var(--hairline)",
                    alignItems: "center",
                    gap: 8,
                    height: 60,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Skeleton width={36} height={36} radius="var(--r-sm)" style={{ flexShrink: 0 }} />
                    <Skeleton width="60%" height={13} radius="var(--r-sm)" />
                  </div>
                  <Skeleton width={48} height={13} radius="var(--r-sm)" style={{ marginLeft: "auto" }} />
                  <Skeleton width={52} height={20} radius={999} style={{ margin: "0 auto" }} />
                  <span />
                </div>
              ))}
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr
                  style={{
                    color: "var(--fg-3)",
                    fontSize: 11,
                    letterSpacing: "0.08em",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  <th style={{ textAlign: "left", padding: "10px 20px", fontWeight: 400 }}>ITEM</th>
                  <th style={{ textAlign: "right", padding: "10px 12px", fontWeight: 400, width: 80 }}>PRICE</th>
                  <th style={{ textAlign: "center", padding: "10px 12px", fontWeight: 400, width: 80 }}>STATUS</th>
                  <th style={{ width: 56, padding: "10px 8px" }} />
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item, idx) => {
                  const selected = item.id === selectedItemId;
                  const hovered = hoveredItemId === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => selectItem(item)}
                      onMouseEnter={() => setHoveredItemId(item.id)}
                      onMouseLeave={() => setHoveredItemId(null)}
                      style={{
                        borderTop: "1px solid var(--hairline)",
                        cursor: "pointer",
                        background: selected ? "var(--surface)" : "transparent",
                      }}
                    >
                      <td style={{ padding: "12px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: "var(--r-sm)",
                              background: "var(--bg-3)",
                              overflow: "hidden",
                              flexShrink: 0,
                            }}
                          >
                            {item.imageUrl && (
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                              />
                            )}
                          </div>
                          <div>
                            <span style={{ fontWeight: selected ? 500 : 400 }}>{item.name}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "12px 12px", textAlign: "right", fontFamily: "var(--font-mono)" }}>
                        ${parseFloat(item.price).toFixed(2)}
                      </td>
                      <td style={{ padding: "12px 12px", textAlign: "center" }}>
                        {item.isSoldOut ? (
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleSoldOut.mutate({ id: item.id, isSoldOut: false }); }}
                            title="Mark available"
                            style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                          >
                            <Badge variant="warn" dot>Sold out</Badge>
                          </button>
                        ) : (
                          <Badge variant={STATUS_COLORS[item.status]} dot>
                            {item.status}
                          </Badge>
                        )}
                      </td>
                      <td style={{ padding: "12px 8px", textAlign: "center", width: 80 }}>
                        {hovered && (
                          <div style={{ display: "flex", gap: 2, justifyContent: "center", alignItems: "center" }}>
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleSoldOut.mutate({ id: item.id, isSoldOut: !item.isSoldOut }); }}
                              title={item.isSoldOut ? "Mark available" : "Mark sold out"}
                              style={{ padding: "3px 7px", borderRadius: 4, border: "1px solid var(--hairline)", background: item.isSoldOut ? "var(--accent-soft)" : "var(--surface)", cursor: "pointer", fontSize: 10, fontFamily: "var(--font-mono)", color: item.isSoldOut ? "var(--accent)" : "var(--fg-3)", lineHeight: 1.4, whiteSpace: "nowrap" }}
                            >
                              {item.isSoldOut ? "IN STOCK" : "86"}
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); moveItem(item.id, -1); }}
                              disabled={idx === 0}
                              style={{ padding: 3, borderRadius: 4, border: "none", background: "transparent", cursor: idx === 0 ? "default" : "pointer", color: idx === 0 ? "var(--fg-4)" : "var(--fg-2)", lineHeight: 1 }}
                              title="Move up"
                            >
                              <Icon name="chevron-up" size={13} />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); moveItem(item.id, 1); }}
                              disabled={idx === filteredItems.length - 1}
                              style={{ padding: 3, borderRadius: 4, border: "none", background: "transparent", cursor: idx === filteredItems.length - 1 ? "default" : "pointer", color: idx === filteredItems.length - 1 ? "var(--fg-4)" : "var(--fg-2)", lineHeight: 1 }}
                              title="Move down"
                            >
                              <Icon name="chevron-down" size={13} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredItems.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      style={{
                        textAlign: "center",
                        padding: "32px 0",
                        color: "var(--fg-4)",
                        fontSize: 13,
                      }}
                    >
                      No items found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Panel backdrop for mobile */}
        <div
          className={"panel-backdrop" + (selectedItem ? " open" : "")}
          onClick={() => setSelectedItemId(null)}
        />

        {/* Item editor */}
        {selectedItem ? (
          <div
            className={"menu-editor-panel open"}
            style={{
              overflow: "auto",
            }}
          >
            <div style={{ padding: 20 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 14,
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    color: "var(--fg-3)",
                    letterSpacing: "0.12em",
                  }}
                >
                  EDIT ITEM
                </span>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    onClick={() => {
                      if (selectedItem) setDeleteTargetItem(selectedItem);
                    }}
                    disabled={deleteItem.isPending && deleteTargetItem?.id === selectedItem.id}
                    style={{
                      padding: 6,
                      borderRadius: "var(--r-sm)",
                      border: "1px solid var(--hairline)",
                      background: "transparent",
                      cursor: (deleteItem.isPending && deleteTargetItem?.id === selectedItem.id) ? "not-allowed" : "pointer",
                      color: "var(--danger)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {deleteItem.isPending && deleteTargetItem?.id === selectedItem.id ? <Spinner size={15} /> : <Icon name="trash" size={15} />}
                  </button>
                  <button
                    onClick={() => setSelectedItemId(null)}
                    style={{
                      padding: 6,
                      borderRadius: "var(--r-sm)",
                      border: "1px solid var(--hairline)",
                      background: "transparent",
                      cursor: "pointer",
                      color: "var(--fg-3)",
                    }}
                  >
                    <Icon name="x" size={15} />
                  </button>
                </div>
              </div>

              {/* Image upload */}
              <label
                style={{
                  display: "block",
                  height: 120,
                  borderRadius: "var(--r-md)",
                  background: "var(--bg-3)",
                  marginBottom: 16,
                  overflow: "hidden",
                  position: "relative",
                  cursor: uploadingImage ? "default" : "pointer",
                }}
              >
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
                {editImageUrl ? (
                  <>
                    <img
                      src={editImageUrl}
                      alt={selectedItem.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    {/* AI-enhanced badge */}
                    {imageEnhanced && (
                      <div style={{
                        position: "absolute",
                        top: 8,
                        left: 8,
                        background: "rgba(26,24,22,0.72)",
                        backdropFilter: "blur(4px)",
                        color: "#fff",
                        fontSize: 10,
                        fontFamily: "var(--font-mono)",
                        letterSpacing: "0.08em",
                        padding: "3px 8px",
                        borderRadius: 999,
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                        pointerEvents: "none",
                      }}>
                        <Icon name="flame" size={10} style={{ color: "var(--accent)" }} />
                        AI ENHANCED
                      </div>
                    )}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(26,24,22,0.45)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        opacity: 0,
                        transition: "opacity 0.15s",
                        color: "#fff",
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                      className="img-hover-overlay"
                      onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                      onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}
                    >
                      <Icon name="upload" size={14} />
                      Change photo
                    </div>
                  </>
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      border: "1.5px dashed var(--hairline-2)",
                      borderRadius: "var(--r-md)",
                    }}
                  >
                    {uploadingImage ? (
                      <>
                        <Skeleton width="40%" height={10} radius="var(--r-sm)" />
                        <Skeleton width="65%" height={10} radius="var(--r-sm)" style={{ marginTop: 6 }} />
                        <span style={{ fontSize: 11, color: "var(--fg-4)", marginTop: 4 }}>Enhancing…</span>
                      </>
                    ) : (
                      <>
                        <Icon name="upload" size={20} style={{ color: "var(--fg-3)" }} />
                        <span style={{ fontSize: 12, color: "var(--fg-3)" }}>Upload photo</span>
                        <span style={{ fontSize: 11, color: "var(--fg-4)" }}>Auto-enhanced · JPG, PNG, WebP · max 5 MB</span>
                      </>
                    )}
                  </div>
                )}
                {uploadingImage && selectedItem.imageUrl && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(26,24,22,0.5)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "column",
                      gap: 6,
                    }}
                  >
                    <Skeleton width={80} height={10} radius="var(--r-sm)" />
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.7)" }}>Enhancing…</span>
                  </div>
                )}
              </label>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Name
                  </label>
                  <Input
                    value={editName}
                    onChange={(e) => { setEditName(e.target.value); setEditDirty(true); }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                      Price
                    </label>
                    <Input
                      mono
                      value={editPrice}
                      onChange={(e) => { setEditPrice(e.target.value); setEditDirty(true); }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                      Status
                    </label>
                    <Select
                      value={editStatus}
                      onChange={(e) => { setEditStatus(e.target.value as MenuItemStatus); setEditDirty(true); }}
                    >
                      <option value="live">Live</option>
                      <option value="draft">Draft</option>
                      <option value="paused">Paused</option>
                    </Select>
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Category
                  </label>
                  <Select
                    value={editCategoryId}
                    onChange={(e) => { setEditCategoryId(e.target.value); setEditDirty(true); }}
                  >
                    <option value="">No category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Description
                  </label>
                  <Textarea
                    value={editDescription}
                    onChange={(e) => { setEditDescription(e.target.value); setEditDirty(true); }}
                    rows={3}
                    placeholder="Short description…"
                  />
                </div>
              </div>

              {/* Dietary tags */}
              <div style={{ marginTop: 16 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 8 }}>
                  Dietary tags
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {DIETARY_OPTIONS.map((opt) => {
                    const active = editDietaryTags.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setEditDietaryTags(
                            active
                              ? editDietaryTags.filter((t) => t !== opt.value)
                              : [...editDietaryTags, opt.value]
                          );
                          setEditDirty(true);
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          padding: "5px 10px",
                          borderRadius: 999,
                          fontSize: 12,
                          border: "1px solid",
                          cursor: "pointer",
                          borderColor: active ? "var(--fg)" : "var(--hairline)",
                          background: active ? "var(--fg)" : "var(--surface)",
                          color: active ? "var(--bg)" : "var(--fg-2)",
                          transition: "all 0.1s",
                        }}
                      >
                        <span style={{ fontSize: 13 }}>{opt.icon}</span>
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Availability schedule */}
              <div style={{ marginTop: 16 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 8 }}>
                  Available hours
                  <span style={{ fontWeight: 400, color: "var(--fg-4)", marginLeft: 6 }}>(leave blank = always)</span>
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="time"
                    value={editAvailableFrom}
                    onChange={(e) => { setEditAvailableFrom(e.target.value); setEditDirty(true); }}
                    style={{ flex: 1, padding: "7px 10px", fontSize: 13, border: "1px solid var(--hairline-2)", borderRadius: "var(--r-md)", background: "var(--surface)", color: "var(--fg)", fontFamily: "var(--font-mono)" }}
                  />
                  <span style={{ fontSize: 12, color: "var(--fg-4)", flexShrink: 0 }}>to</span>
                  <input
                    type="time"
                    value={editAvailableTo}
                    onChange={(e) => { setEditAvailableTo(e.target.value); setEditDirty(true); }}
                    style={{ flex: 1, padding: "7px 10px", fontSize: 13, border: "1px solid var(--hairline-2)", borderRadius: "var(--r-md)", background: "var(--surface)", color: "var(--fg)", fontFamily: "var(--font-mono)" }}
                  />
                  {(editAvailableFrom || editAvailableTo) && (
                    <button
                      type="button"
                      onClick={() => { setEditAvailableFrom(""); setEditAvailableTo(""); setEditDirty(true); }}
                      style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--fg-4)", padding: 4 }}
                      title="Clear schedule"
                    >
                      <Icon name="x" size={13} />
                    </button>
                  )}
                </div>
                {editAvailableFrom && editAvailableTo && (
                  <div style={{ fontSize: 11, color: "var(--ok)", marginTop: 5, fontFamily: "var(--font-mono)" }}>
                    ✓ Visible {editAvailableFrom}–{editAvailableTo} daily
                  </div>
                )}
                {(editAvailableFrom && !editAvailableTo) || (!editAvailableFrom && editAvailableTo) ? (
                  <div style={{ fontSize: 11, color: "var(--warn)", marginTop: 5, fontFamily: "var(--font-mono)" }}>
                    Set both times or neither
                  </div>
                ) : null}
              </div>

              {/* Variants */}
              <div style={{ marginTop: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 500 }}>Variants</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {selectedItem.variants.map((v) => (
                    <div
                      key={v.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 12px",
                        background: "var(--bg-2)",
                        borderRadius: "var(--r-sm)",
                        fontSize: 13,
                      }}
                    >
                      <span>{v.name}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontFamily: "var(--font-mono)", color: "var(--fg-3)", fontSize: 12 }}>
                          {parseFloat(v.priceModifier) > 0 ? `+$${parseFloat(v.priceModifier).toFixed(2)}` : "base"}
                        </span>
                        <button
                          onClick={() => removeVariant.mutate({ itemId: selectedItem.id, variantId: v.id })}
                          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--fg-3)", padding: 2 }}
                        >
                          <Icon name="x" size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                  <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                    <Input
                      value={newVariantName}
                      onChange={(e) => setNewVariantName(e.target.value)}
                      placeholder="Name"
                      style={{ flex: 2, fontSize: 12 }}
                    />
                    <Input
                      mono
                      value={newVariantPrice}
                      onChange={(e) => setNewVariantPrice(e.target.value)}
                      placeholder="+$"
                      style={{ flex: 1, fontSize: 12 }}
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => newVariantName.trim() && addVariant.mutate()}
                      disabled={addVariant.isPending}
                    >
                      <Icon name="plus" size={13} />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Extras */}
              <div style={{ marginTop: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 500 }}>Extras</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {selectedItem.extras.map((ex) => (
                    <div
                      key={ex.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 12px",
                        background: "var(--bg-2)",
                        borderRadius: "var(--r-sm)",
                        fontSize: 13,
                      }}
                    >
                      <span>{ex.name}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontFamily: "var(--font-mono)", color: "var(--fg-3)", fontSize: 12 }}>
                          +${parseFloat(ex.price).toFixed(2)}
                        </span>
                        <button
                          onClick={() => removeExtra.mutate({ itemId: selectedItem.id, extraId: ex.id })}
                          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--fg-3)", padding: 2 }}
                        >
                          <Icon name="x" size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                  <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                    <Input
                      value={newExtraName}
                      onChange={(e) => setNewExtraName(e.target.value)}
                      placeholder="Name"
                      style={{ flex: 2, fontSize: 12 }}
                    />
                    <Input
                      mono
                      value={newExtraPrice}
                      onChange={(e) => setNewExtraPrice(e.target.value)}
                      placeholder="+$"
                      style={{ flex: 1, fontSize: 12 }}
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => newExtraName.trim() && addExtra.mutate()}
                      disabled={addExtra.isPending}
                    >
                      <Icon name="plus" size={13} />
                    </Button>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 22, display: "flex", gap: 8 }}>
                <Button
                  variant="default"
                  style={{ flex: 1 }}
                  onClick={() => selectItem(selectedItem)}
                  disabled={!editDirty}
                >
                  Discard
                </Button>
                <Button
                  variant="primary"
                  style={{ flex: 1 }}
                  onClick={() => updateItem.mutate()}
                  disabled={!editDirty || updateItem.isPending}
                >
                  {updateItem.isPending ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div
            className="menu-editor-panel"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              gap: 8,
              color: "var(--fg-4)",
            }}
          >
            <Icon name="utensils" size={28} />
            <span style={{ fontSize: 13 }}>Select an item to edit</span>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteTargetCat}
        onClose={() => setDeleteTargetCat(null)}
        onConfirm={() => {
          if (deleteTargetCat) deleteCategory.mutate(deleteTargetCat.id);
        }}
        title="Delete Category"
        description={`Delete "${deleteTargetCat?.name}"? Items in this category will become uncategorized.`}
        confirmText="Delete Category"
        isLoading={deleteCategory.isPending}
      />

      <ConfirmModal
        isOpen={!!deleteTargetItem}
        onClose={() => setDeleteTargetItem(null)}
        onConfirm={() => {
          if (deleteTargetItem) deleteItem.mutate(deleteTargetItem.id);
        }}
        title="Delete Item"
        description={`Are you sure you want to delete "${deleteTargetItem?.name}"?`}
        confirmText="Delete Item"
        isLoading={deleteItem.isPending}
      />
    </div>
  );
}
