import { Fragment } from "react";

function MetaLine({ items, breakBefore, className = "" }) {
  const visible = items.filter(Boolean);

  return (
    <p className={"meta flex flex-wrap gap-x-2 gap-y-1 " + className}>
      {visible.map((item, index) => {
        const startsMobileLine = index === breakBefore;

        return (
          <Fragment key={index}>
            {startsMobileLine && <span aria-hidden="true" className="basis-full sm:hidden" />}
            <span className="whitespace-nowrap">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={"mr-2" + (startsMobileLine ? " hidden sm:inline" : "")}
                >
                  ·
                </span>
              )}
              {item}
            </span>
          </Fragment>
        );
      })}
    </p>
  );
}

export default MetaLine;
