import Image from "next/image";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { ChevronRight } from "lucide-react";
import { analysisPath, hostOf, slugOf, type Site } from "@/lib/sites";

export function SiteCard({ name, url }: Site) {
  return (
    <ClickableCard label={`Analyze the ${name} privacy policy`} href={analysisPath(url)} padding={4}>
      <HStack gap={2} vAlign="center" hAlign="between">
        <HStack gap={3} vAlign="center" style={{ minWidth: 0 }}>
          <Image src={`/sites/${slugOf(name)}.png`} alt="" width={32} height={32} className="site-icon" unoptimized />
          <VStack gap={0} style={{ minWidth: 0 }}>
            <Text weight="semibold">{name}</Text>
            <Text type="supporting" color="secondary" maxLines={1}>{hostOf(url)}</Text>
          </VStack>
        </HStack>
        <ChevronRight size={16} color="var(--color-text-secondary)" aria-hidden style={{ flex: "none" }} />
      </HStack>
    </ClickableCard>
  );
}
