import { Fragment } from 'react'
import TimelineItem from './TimelineItem.jsx'

function Timeline({ orgs }) {
  return <>
    { orgs.map((org, i) => (
      <Fragment key={i}>
        <h3 className="mt-10">{org.org} <span className="location">{org.location}</span></h3>
        <div className="mt-6">
          {org.roles.map((role, j) => (
            <TimelineItem
              key={role.title}
              title={role.title}
              dates={role.dates}
              desc={role.desc}
              tags={role.tags}
              isOnly={org.roles.length === 1}
              isLast={j === org.roles.length - 1}
            />
          ))}
        </div>
      </Fragment>
    )) }
  </>
}

export default Timeline
