import { Fragment } from "react";
import TimelineItem from "./TimelineItem";
import type { Org } from "../data" 

type Props = { orgs: Org[] }

function Timeline({ orgs }: Props) {
  return (
    <>
      {orgs.map((org) => (
        <Fragment key={org.org}>
          <h3 className="mt-10">
            {org.org} <span className="location">{org.location}</span>
          </h3>
          <div className="mt-6">
            {org.roles.map((role, j) => (
              <TimelineItem key={role.title} {...role} isOnly={org.roles.length === 1} isLast={j === org.roles.length - 1}/>
            ))}
          </div>
        </Fragment>
      ))}
    </>
  );
}

export default Timeline;
