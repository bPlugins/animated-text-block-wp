import { Button, Dashicon, Popover, ToolbarItem, Tooltip } from "@wordpress/components";
import { useState } from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import "./style.scss";
const ThemeSwitcher = ({
  themes = [],
  isTooltip = false,
  visibleCount = 5,
  value = "default",
  buttonLabel = __("More Themes", "animated-text-block"),
  onChange = () => {},
}) => {
  const [open, setOpen] = useState(false);
  const visibleThemes = themes?.slice(0, visibleCount);
  const existingThemes = themes?.slice(visibleCount);

  const handleSelect = (themeValue) => {
    onChange(themeValue);
  };
  const ThemeButton = ({ theme }) => {
    const isActive = value === theme?.value;

    return (
      <Tooltip text={isTooltip ? theme?.tooltip : null}>
        {/* ToolbarItem: a real block-toolbar item (keyboard navigation, no "custom toolbar controls" deprecation) */}
        <ToolbarItem
          as={Button}
          className={`bpl_theme_picker-btn ${isActive ? "active" : ""}`}
          onClick={() => handleSelect(theme?.value)}
           // keep clickable if you want up sell
        >
          <span>{theme?.label}</span>
       
        </ToolbarItem>
      </Tooltip>
    );
  };

  return (
    <div className="bpl_theme_picker" style={{ display: "flex" }}>
      {visibleThemes?.length > 0 &&
        visibleThemes?.map((theme) => (
          <ThemeButton key={theme?.value} theme={theme} />
        ))}

      {existingThemes?.length > 0 && (
        <>
          <ToolbarItem
            as={Button}
            icon={<Dashicon icon="admin-appearance" />}
            variant="secondary"
            className="theme-trigger"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            style={{ marginLeft: "1em" }}
          >
            {buttonLabel}
          </ToolbarItem>

          {open && (
            <Popover
              position="bottom left"
              className="bpl_theme_picker_popover"
              onClose={() => setOpen(false)}
              onFocusOutside={() => setOpen(false)}
              focusOnMount={false}
            >
              <div className="bpl_theme_picker_popover-grid">
                {existingThemes?.map((theme) => {
                  const isActive = value === theme?.value;
                 

                  return (
                    <div
                      key={theme?.value}
                      className={`theme-card ${isActive ? "active" : ""}`}
                      onClick={() => {
                        handleSelect(theme?.value);
                        setOpen(false);
                      }}
                    >
                      <div className="theme-preview">
                        <span className="preview-bar" />
                        <span className="preview-bar small" />
                      </div>

                      <span className="theme-name">
                        {theme?.label}
                     
                      </span>
                    </div>
                  );
                })}
              </div>
            </Popover>
          )}
        </>
      )}
    </div>
  );
};

export default ThemeSwitcher;
