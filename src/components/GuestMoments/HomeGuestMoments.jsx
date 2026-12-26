import { Heading } from "../Heading/Heading";
import HoverLink from "../ui/HoverLink";
import { getMoments, MIN_STRIP } from "@/lib/moments";
import { MomentStrip } from "./GuestMoments";

/** Home page: the newest guest photos. Appears by itself from the third photo on. */
export default async function HomeGuestMoments() {
  const moments = await getMoments();
  if (moments.length < MIN_STRIP) return null;
  return (
    <section className="layout-pt-lg layout-pb-lg">
      <div className="container">
        <div className="row justify-between items-end y-gap-10">
          <div className="col-auto">
            <Heading level={2} text="Guest moments" className="text-30 md:text-24" />
          </div>
          <div className="col-auto">
            <HoverLink href="/guest-moments" className="text-accent-1 underline fw-500">See all guest photos</HoverLink>
          </div>
        </div>
        <div className="mt-30"><MomentStrip moments={moments} /></div>
      </div>
    </section>
  );
}
