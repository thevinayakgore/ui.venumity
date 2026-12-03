import FAQ from "./faq/page";
import CTA from "@/components/site/sections/cta";
import Hero from "@/components/site/sections/hero";
import Blocks from "@/components/site/sections/blocks";
import YouTube from "@/components/site/sections/youtube";
import Articles from "@/components/site/sections/articles";
import Primitives from "@/components/site/sections/primitives";
import { getMdxDescriptionsMap } from "@/registry/mdx-descriptions.server";

export default function page() {
  const componentMdxOverrides = getMdxDescriptionsMap("components");
  const primitiveMdxOverrides = getMdxDescriptionsMap("primitives");

  return (
    <div className="w-full">
      <Hero />
      <Blocks mdxOverrides={componentMdxOverrides} />
      <Primitives mdxOverrides={primitiveMdxOverrides} />
      <YouTube />
      <Articles />
      <CTA />
      <FAQ />
    </div>
  );
}
