import { CENTRAL_CONTACT } from "@/data/mockData";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { Branch, RoomType } from "@/types/database";

// Structured data so Google can show the branch as a place to stay.
export function BranchJsonLd({ branch, rooms }: { branch: Branch; rooms: RoomType[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Hostel",
    name: `${SITE_NAME} – ${branch.name_en}`,
    alternateName: `NONOTERU ${branch.name_th}`,
    description: branch.description_en,
    url: `${SITE_URL}/${branch.slug}`,
    image: [branch.hero_image_url, branch.building_image_url].filter(Boolean),
    telephone: CENTRAL_CONTACT.phoneIntl,
    sameAs: [CENTRAL_CONTACT.facebookUrl],
    logo: `${SITE_URL}/images/logos/nonoteru-logo.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: branch.address_en || branch.address,
      addressLocality: "Chiang Mai",
      addressRegion: "Chiang Mai",
      addressCountry: "TH",
    },
    hasMap: branch.map_url,
    amenityFeature: ["Free Wi-Fi", "24-hour common lounge", "Lower bunks only"].map(
      (name) => ({ "@type": "LocationFeatureSpecification", name, value: true })
    ),
    containsPlace: rooms.map((room) => ({
      "@type": "HotelRoom",
      name: room.name_en,
      occupancy: { "@type": "QuantitativeValue", maxValue: room.max_guests },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
