import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import CreatePostModal from "./CreatePostModal";

const COPYRIGHT_YEAR = new Date().getFullYear();

const THEME_LABELS = {
  light: "🌝 Light",
  dark: "🌚 Dark",
  auto: "🌗 Auto",
};

function applyTheme(theme) {
  const resolved =
    theme === "auto"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;
  document.documentElement.setAttribute("data-bs-theme", resolved);
}

export default function Layout() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "auto",
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const closeMenus = () => {
    setMenuOpen(false);
    setThemeOpen(false);
  };
  const closeCreate = useCallback(() => setCreateOpen(false), []);
  const handleCreated = useCallback(
    (post) => {
      setCreateOpen(false);
      setMenuOpen(false);
      navigate(`/posts/${post.id}`);
    },
    [navigate],
  );

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem("theme", theme);

    if (theme !== "auto") {
      return undefined;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("auto");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  useEffect(() => {
    if (!themeOpen) {
      return undefined;
    }

    function closeMenu() {
      setThemeOpen(false);
    }

    document.addEventListener("click", closeMenu);
    return () => document.removeEventListener("click", closeMenu);
  }, [themeOpen]);

  function chooseTheme(nextTheme) {
    setTheme(nextTheme);
    setThemeOpen(false);
  }

  return (
    <div className="d-flex flex-column flex-grow-1">
      <header className="site-header">
        <nav className="navbar navbar-expand-md bg-steel fixed-top" data-bs-theme="dark">
          <div className="container">
            <Link className="navbar-brand me-4" to="/" onClick={closeMenus}>
              FastAPI Blog
            </Link>
            <button
              className="navbar-toggler"
              type="button"
              aria-controls="navbarToggle"
              aria-expanded={menuOpen}
              aria-label="Toggle navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="navbar-toggler-icon" />
            </button>
            <div
              className={`collapse navbar-collapse${menuOpen ? " show" : ""}`}
              id="navbarToggle"
            >
              <div className="navbar-nav me-auto">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    isActive ? "nav-link active" : "nav-link"
                  }
                  onClick={closeMenus}
                >
                  Home
                </NavLink>
              </div>
              <div className="navbar-nav">
                <button
                  className="btn btn-outline-light mb-2 mb-md-0 me-md-3"
                  type="button"
                  onClick={() => setCreateOpen(true)}
                >
                  New Post
                </button>
                <div
                  className="nav-item dropdown"
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    className="nav-link dropdown-toggle"
                    type="button"
                    id="bd-theme"
                    aria-expanded={themeOpen}
                    onClick={() => setThemeOpen((open) => !open)}
                  >
                    <span id="bd-theme-text">{THEME_LABELS[theme]}</span>
                  </button>
                  <ul
                    className={`dropdown-menu dropdown-menu-end${themeOpen ? " show" : ""}`}
                    aria-labelledby="bd-theme"
                  >
                    <li>
                      <button
                        className="dropdown-item"
                        type="button"
                        onClick={() => chooseTheme("light")}
                      >
                        🌝 Light
                      </button>
                    </li>
                    <li>
                      <button
                        className="dropdown-item"
                        type="button"
                        onClick={() => chooseTheme("dark")}
                      >
                        🌚 Dark
                      </button>
                    </li>
                    <li>
                      <button
                        className="dropdown-item"
                        type="button"
                        onClick={() => chooseTheme("auto")}
                      >
                        🌗 Auto
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>

      <main role="main" className="container">
        <div className="row">
          <div className="col-md-8">
            <Outlet />
          </div>
          <aside className="col-md-4">
            <div className="content-section py-3 px-4 mb-4">
              <h3>Our Sidebar</h3>
              <p className="text-body-secondary">
                You can put any information here you'd like.
              </p>
              <ul className="list-group">
                <li className="list-group-item">Latest Posts</li>
                <li className="list-group-item">Announcements</li>
                <li className="list-group-item">Calendars</li>
                <li className="list-group-item">etc</li>
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <footer className="mt-auto py-3 bg-body-tertiary border-top">
        <div className="container text-center">
          <p className="text-body-secondary mb-0">
            © {COPYRIGHT_YEAR} Anirudh Kudikala
          </p>
        </div>
      </footer>

      {createOpen ? (
        <CreatePostModal onClose={closeCreate} onCreated={handleCreated} />
      ) : null}
    </div>
  );
}
