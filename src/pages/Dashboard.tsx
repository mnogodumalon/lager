import { useState, useEffect } from "react";
import {
  Package,
  AlertTriangle,
  Layers,
  MapPin,
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  Settings,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { LivingAppsService } from "@/services/livingAppsService";
import type { InventoryItems, CreateInventoryItems } from "@/types/app";

// Default categories and locations - will be extended by user entries
const defaultCategories = ["Elektronik", "Zubehör", "Möbel", "Büromaterial"];
const defaultLocations = ["A1-01", "A1-05", "B2-15", "C3-08", "D1-22", "E4-10"];

export default function Dashboard() {
  const [items, setItems] = useState<InventoryItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItems | null>(null);
  const [itemToDelete, setItemToDelete] = useState<InventoryItems | null>(null);

  // Custom categories and locations (stored in localStorage)
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem("warehouse_categories");
    return saved ? JSON.parse(saved) : [];
  });
  const [customLocations, setCustomLocations] = useState<string[]>(() => {
    const saved = localStorage.getItem("warehouse_locations");
    return saved ? JSON.parse(saved) : [];
  });
  const [newCategory, setNewCategory] = useState("");
  const [newLocation, setNewLocation] = useState("");

  const [formData, setFormData] = useState<CreateInventoryItems>({
    sku: "",
    name: "",
    category: undefined,
    quantity: 0,
    min_stock: 0,
    location: undefined,
  });

  // Combine default and custom categories/locations
  const allCategories = [...new Set([...defaultCategories, ...customCategories])];
  const allLocations = [...new Set([...defaultLocations, ...customLocations])];

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      setLoading(true);
      const data = await LivingAppsService.getInventoryItems();
      setItems(data);
    } catch (error) {
      console.error("Failed to load items:", error);
    } finally {
      setLoading(false);
    }
  };

  // Save custom categories/locations to localStorage
  useEffect(() => {
    localStorage.setItem("warehouse_categories", JSON.stringify(customCategories));
  }, [customCategories]);

  useEffect(() => {
    localStorage.setItem("warehouse_locations", JSON.stringify(customLocations));
  }, [customLocations]);

  const addCategory = () => {
    if (newCategory.trim() && !allCategories.includes(newCategory.trim())) {
      setCustomCategories([...customCategories, newCategory.trim()]);
      setNewCategory("");
    }
  };

  const removeCategory = (cat: string) => {
    setCustomCategories(customCategories.filter((c) => c !== cat));
  };

  const addLocation = () => {
    if (newLocation.trim() && !allLocations.includes(newLocation.trim())) {
      setCustomLocations([...customLocations, newLocation.trim()]);
      setNewLocation("");
    }
  };

  const removeLocation = (loc: string) => {
    setCustomLocations(customLocations.filter((l) => l !== loc));
  };

  const filteredItems = items.filter((item) => {
    const name = item.fields.name?.toLowerCase() || "";
    const sku = item.fields.sku?.toLowerCase() || "";
    const category = item.fields.category?.toLowerCase() || "";
    const searchLower = search.toLowerCase();
    return (
      name.includes(searchLower) ||
      sku.includes(searchLower) ||
      category.includes(searchLower)
    );
  });

  const totalItems = items.reduce(
    (sum, item) => sum + (item.fields.quantity || 0),
    0
  );
  const lowStockItems = items.filter(
    (item) => (item.fields.quantity || 0) < (item.fields.min_stock || 0)
  );
  const uniqueCategories = [
    ...new Set(items.map((item) => item.fields.category).filter(Boolean)),
  ];
  const uniqueLocations = [
    ...new Set(items.map((item) => item.fields.location).filter(Boolean)),
  ];

  const getStockStatus = (item: InventoryItems) => {
    const qty = item.fields.quantity || 0;
    const minStock = item.fields.min_stock || 0;
    if (qty === 0) return "destructive";
    if (qty < minStock) return "warning";
    return "success";
  };

  const getStockLabel = (item: InventoryItems) => {
    const qty = item.fields.quantity || 0;
    const minStock = item.fields.min_stock || 0;
    if (qty === 0) return "Leer";
    if (qty < minStock) return "Niedrig";
    return "OK";
  };

  const openNewDialog = () => {
    setEditingItem(null);
    setFormData({
      sku: "",
      name: "",
      category: undefined,
      quantity: 0,
      min_stock: 0,
      location: undefined,
    });
    setDialogOpen(true);
  };

  const openEditDialog = (item: InventoryItems) => {
    setEditingItem(item);
    setFormData({
      sku: item.fields.sku || "",
      name: item.fields.name || "",
      category: item.fields.category,
      quantity: item.fields.quantity || 0,
      min_stock: item.fields.min_stock || 0,
      location: item.fields.location,
    });
    setDialogOpen(true);
  };

  const openDeleteDialog = (item: InventoryItems) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      if (editingItem) {
        await LivingAppsService.updateInventoryItem(
          editingItem.record_id,
          formData
        );
      } else {
        await LivingAppsService.createInventoryItem(formData);
      }
      await loadItems();
      setDialogOpen(false);
    } catch (error) {
      console.error("Failed to save:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      setSaving(true);
      await LivingAppsService.deleteInventoryItem(itemToDelete.record_id);
      await loadItems();
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    } catch (error) {
      console.error("Failed to delete:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Lagerverwaltung
            </h1>
            <p className="text-muted-foreground">
              Übersicht und Verwaltung Ihres Lagerbestands
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setSettingsDialogOpen(true)}>
              <Settings className="size-4" />
              Einstellungen
            </Button>
            <Button onClick={openNewDialog}>
              <Plus className="size-4" />
              Artikel hinzufügen
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Gesamtbestand
              </CardTitle>
              <Package className="size-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalItems}</div>
              <p className="text-sm text-muted-foreground">Artikel insgesamt</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Niedrige Bestände
              </CardTitle>
              <AlertTriangle className="size-5 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{lowStockItems.length}</div>
              <p className="text-sm text-muted-foreground">
                Unter Mindestbestand
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Kategorien
              </CardTitle>
              <Layers className="size-5 text-info" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {uniqueCategories.length}
              </div>
              <p className="text-sm text-muted-foreground">Verschiedene Typen</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Lagerplätze
              </CardTitle>
              <MapPin className="size-5 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{uniqueLocations.length}</div>
              <p className="text-sm text-muted-foreground">Belegte Standorte</p>
            </CardContent>
          </Card>
        </div>

        {/* Inventory Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Artikelbestand</CardTitle>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Suche nach Artikel, SKU, Kategorie..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Artikel</TableHead>
                  <TableHead>Kategorie</TableHead>
                  <TableHead className="text-right">Menge</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Lagerplatz</TableHead>
                  <TableHead className="text-right">Aktionen</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => (
                  <TableRow key={item.record_id}>
                    <TableCell className="font-mono text-sm">
                      {item.fields.sku}
                    </TableCell>
                    <TableCell className="font-medium">
                      {item.fields.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {item.fields.category || "-"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {item.fields.quantity} / {item.fields.min_stock}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStockStatus(item)}>
                        {getStockLabel(item)}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono">
                      {item.fields.location || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEditDialog(item)}
                        >
                          <Edit2 className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openDeleteDialog(item)}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredItems.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-8 text-center text-muted-foreground"
                    >
                      {items.length === 0
                        ? "Noch keine Artikel vorhanden. Fügen Sie Ihren ersten Artikel hinzu!"
                        : "Keine Artikel gefunden"}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingItem ? "Artikel bearbeiten" : "Neuer Artikel"}
              </DialogTitle>
              <DialogDescription>
                {editingItem
                  ? "Bearbeiten Sie die Artikelinformationen"
                  : "Fügen Sie einen neuen Artikel zum Lagerbestand hinzu"}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  value={formData.sku}
                  onChange={(e) =>
                    setFormData({ ...formData, sku: e.target.value })
                  }
                  placeholder="z.B. SKU-006"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="name">Artikelname</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="z.B. Tastatur mechanisch"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category">Kategorie</Label>
                <Select
                  value={formData.category || ""}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      category: value,
                    })
                  }
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Kategorie wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {allCategories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="quantity">Menge</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quantity: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="min_stock">Mindestbestand</Label>
                  <Input
                    id="min_stock"
                    type="number"
                    value={formData.min_stock}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        min_stock: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Lagerplatz</Label>
                <Select
                  value={formData.location || ""}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      location: value,
                    })
                  }
                >
                  <SelectTrigger id="location">
                    <SelectValue placeholder="Lagerplatz wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {allLocations.map((loc) => (
                      <SelectItem key={loc} value={loc}>
                        {loc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Abbrechen
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="size-4 animate-spin" />}
                {editingItem ? "Speichern" : "Hinzufügen"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Artikel löschen</DialogTitle>
              <DialogDescription>
                Sind Sie sicher, dass Sie &quot;{itemToDelete?.fields.name}&quot;
                löschen möchten? Diese Aktion kann nicht rückgängig gemacht
                werden.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDeleteDialogOpen(false)}
              >
                Abbrechen
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving && <Loader2 className="size-4 animate-spin" />}
                Löschen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Settings Dialog */}
        <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Einstellungen</DialogTitle>
              <DialogDescription>
                Verwalten Sie Kategorien und Lagerplätze für Ihr Lagersystem
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              {/* Categories Section */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Kategorien</Label>
                <div className="flex gap-2">
                  <Input
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Neue Kategorie..."
                    onKeyDown={(e) => e.key === "Enter" && addCategory()}
                  />
                  <Button onClick={addCategory} disabled={!newCategory.trim()}>
                    <Plus className="size-4" />
                    Hinzufügen
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {allCategories.map((cat) => (
                    <Badge
                      key={cat}
                      variant="secondary"
                      className="py-1.5 px-3 text-sm"
                    >
                      {cat}
                      {customCategories.includes(cat) && (
                        <button
                          onClick={() => removeCategory(cat)}
                          className="ml-2 hover:text-destructive"
                        >
                          <X className="size-3" />
                        </button>
                      )}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Standard-Kategorien können nicht gelöscht werden
                </p>
              </div>

              {/* Locations Section */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Lagerplätze</Label>
                <div className="flex gap-2">
                  <Input
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Neuer Lagerplatz (z.B. F5-12)..."
                    onKeyDown={(e) => e.key === "Enter" && addLocation()}
                  />
                  <Button onClick={addLocation} disabled={!newLocation.trim()}>
                    <Plus className="size-4" />
                    Hinzufügen
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {allLocations.map((loc) => (
                    <Badge
                      key={loc}
                      variant="outline"
                      className="py-1.5 px-3 text-sm font-mono"
                    >
                      {loc}
                      {customLocations.includes(loc) && (
                        <button
                          onClick={() => removeLocation(loc)}
                          className="ml-2 hover:text-destructive"
                        >
                          <X className="size-3" />
                        </button>
                      )}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Standard-Lagerplätze können nicht gelöscht werden
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => setSettingsDialogOpen(false)}>
                Fertig
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
