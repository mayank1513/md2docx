import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import Image from "next/image";
import icon from "@/app/icon.png";
import { githubUrl, name } from "@/meta.json";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="font-bold flex gap-2 items-center">
          <Image src={icon} alt={`${name} logo`} width={28} /> {name}
        </span>
      ),
    },
    links: [
      { text: "Documentation", url: "/docs" },
      { text: "Playground", url: "/playground" },
      { text: "Multi-Section", url: "/multi-section" },
      { text: "Template Patcher", url: "/patch" },
      { text: "Benchmarks", url: "/benchmarks" },
    ],
    githubUrl,
  };
}
