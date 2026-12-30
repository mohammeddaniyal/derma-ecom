import { Container } from "@modules/common/components/ui"

const SkeletonProductPreview = () => {
  return (
    <div className="animate-pulse motion-reduce:animate-none">
      <Container className="aspect-square w-full rounded-lg border border-line/50 bg-frame p-0" />
      <div className="mt-3 flex flex-col gap-2">
        <div className="h-4 w-3/4 rounded bg-frame" />
        <div className="h-4 w-1/3 rounded bg-frame" />
      </div>
    </div>
  )
}

export default SkeletonProductPreview
