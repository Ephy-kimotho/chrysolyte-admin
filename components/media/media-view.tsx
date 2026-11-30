"use client"

import { useState } from "react"
import { ImageIcon, Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react"

import { LoadError } from "@/components/load-error"
import { PageBanner } from "@/components/page-banner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  useDeleteMedia,
  useMedia,
  useUploadMedia,
} from "@/hooks/use-media"
import { mediaEntityTypes, mediaTags } from "@/lib/types/media"

const all = "all"

/** Entity type implied by a media tag, e.g. `public.hero` → `public_site`. */
function entityForTag(tagValue: string) {
  const prefix = tagValue.split(".")[0]
  return prefix === "public" ? "public_site" : prefix
}

/** First tag that belongs to an entity type, used when the entity changes. */
function firstTagForEntity(entity: string) {
  const prefix = entity === "public_site" ? "public." : `${entity}.`
  return mediaTags.find((item) => item.startsWith(prefix)) ?? mediaTags[0]
}

export function MediaView() {
  const [tag, setTag] = useState<string>()
  const [entityType, setEntityType] = useState<string>()
  const [uploadOpen, setUploadOpen] = useState(false)
  const media = useMedia({ tag, entityType })
  const remove = useDeleteMedia()

  return (
    <div className="flex flex-col gap-4">
      <PageBanner
        title="Media library"
        description="Project covers, galleries, site-report photos, brand images and public-site placements."
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Select value={tag ?? all} onValueChange={(v) => setTag(v === all ? undefined : v)}>
            <SelectTrigger className="h-10 w-48 rounded-xl">
              <SelectValue placeholder="All tags" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={all}>All tags</SelectItem>
              {mediaTags.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={entityType ?? all}
            onValueChange={(v) => setEntityType(v === all ? undefined : v)}
          >
            <SelectTrigger className="h-10 w-44 rounded-xl">
              <SelectValue placeholder="All entities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={all}>All entities</SelectItem>
              {mediaEntityTypes.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="h-10 rounded-xl px-4" onClick={() => setUploadOpen(true)}>
          <PlusIcon />
          Upload image
        </Button>
      </div>

      {media.isError ? (
        <LoadError
          error={media.error}
          fallback="We couldn't load the media library."
          onRetry={() => media.refetch()}
          isRetrying={media.isFetching}
        />
      ) : media.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : (media.data ?? []).length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed px-5 py-16 text-center text-sm text-muted-foreground">
          <ImageIcon className="size-6" />
          No images match these filters.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(media.data ?? []).map((asset) => (
            <div
              key={asset.assetId}
              className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
            >
              <div className="aspect-[4/3] bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.url}
                  alt={asset.caption ?? asset.filename ?? "Media asset"}
                  className="size-full object-cover"
                />
              </div>
              <div className="space-y-1 p-4">
                <p className="truncate font-medium">
                  {asset.caption || asset.filename || asset.tag}
                </p>
                <p className="text-xs text-muted-foreground">
                  {asset.tag} · {asset.entityType}
                  {asset.entityId ? ` · ${asset.entityId}` : ""}
                </p>
                <div className="flex justify-end pt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-full px-3 text-destructive"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (window.confirm("Delete this image?")) {
                        remove.mutate(asset.assetId)
                      }
                    }}
                  >
                    {remove.isPending ? (
                      <Loader2Icon className="animate-spin" />
                    ) : (
                      <Trash2Icon />
                    )}
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <UploadMediaDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        defaultTag={tag}
        defaultEntityType={entityType}
      />
    </div>
  )
}

function UploadMediaDialog({
  open,
  onOpenChange,
  defaultTag,
  defaultEntityType,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultTag?: string
  defaultEntityType?: string
}) {
  const upload = useUploadMedia()
  const [file, setFile] = useState<File | null>(null)
  const [tag, setTag] = useState(defaultTag ?? "project.gallery")
  const [entityType, setEntityType] = useState(
    defaultEntityType ?? entityForTag(defaultTag ?? "project.gallery")
  )
  const [entityId, setEntityId] = useState("")
  const [caption, setCaption] = useState("")

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!file) return
    upload.mutate(
      {
        file,
        tag,
        entityType,
        entityId: entityId.trim() || undefined,
        caption: caption.trim() || undefined,
      },
      {
        onSuccess: () => {
          setFile(null)
          setCaption("")
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 p-0">
        <DialogHeader className="gap-1 border-b px-6 py-5">
          <DialogTitle>Upload image</DialogTitle>
          <DialogDescription>
            JPEG, PNG or WebP. Single-slot tags replace the previous image.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit}>
          <div className="grid gap-4 px-6 py-5">
            <Field>
              <FieldLabel htmlFor="media-file">Image</FieldLabel>
              <Input
                id="media-file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="media-tag">Tag</FieldLabel>
                <Select
                  value={tag}
                  onValueChange={(value) => {
                    setTag(value)
                    setEntityType(entityForTag(value))
                  }}
                >
                  <SelectTrigger id="media-tag">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {mediaTags.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="media-entity">Entity type</FieldLabel>
                <Select
                  value={entityType}
                  onValueChange={(value) => {
                    setEntityType(value)
                    if (entityForTag(tag) !== value) {
                      setTag(firstTagForEntity(value))
                    }
                  }}
                >
                  <SelectTrigger id="media-entity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {mediaEntityTypes.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="media-entity-id">Entity ID</FieldLabel>
              <Input
                id="media-entity-id"
                value={entityId}
                onChange={(e) => setEntityId(e.target.value)}
                placeholder="Project id, report id or public-site slug"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="media-caption">Caption</FieldLabel>
              <Textarea
                id="media-caption"
                rows={2}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </Field>
          </div>
          <DialogFooter className="border-t px-6 py-4">
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-xl px-5"
              onClick={() => onOpenChange(false)}
              disabled={upload.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-10 rounded-xl px-5"
              disabled={upload.isPending || !file}
            >
              {upload.isPending && <Loader2Icon className="animate-spin" />}
              Upload
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
