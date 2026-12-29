import { useDesignStore } from "../store/designStore";
import { SERIF_FONTS, SCRIPT_FONTS } from "../utils/fonts";

export function ControlPanel() {
  const {
    name,
    initial,
    fullName,
    viewMode,
    backgroundMode,
    setName,
    setInitial,
    setFullName,
    setViewMode,
    setBackgroundMode,
  } = useDesignStore();

  return (
    <div className="w-80 bg-white shadow-lg p-6 overflow-y-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Design Controls</h2>

      {/* Name Input */}
      <section className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter name..."
        />
        <p className="text-xs text-gray-500 mt-1">
          Initial letter: <span className="font-bold">{initial.letter}</span>
        </p>
      </section>

      {/* Initial Letter Settings */}
      <section className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-700">
          Initial Letter
        </h3>

        <label className="block text-sm font-medium text-gray-700 mb-2">
          Font
        </label>
        <select
          value={initial.fontFamily}
          onChange={(e) => setInitial({ fontFamily: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
        >
          {SERIF_FONTS.map((font) => (
            <option key={font.name} value={font.name}>
              {font.displayName}
            </option>
          ))}
        </select>

        <label className="block text-sm font-medium text-gray-700 mb-2">
          Height: {initial.height}mm
        </label>
        <input
          type="range"
          min="80"
          max="300"
          value={initial.height}
          onChange={(e) => setInitial({ height: Number(e.target.value) })}
          className="w-full mb-4"
        />

        <label className="block text-sm font-medium text-gray-700 mb-2">
          Thickness: {initial.thickness}mm
        </label>
        <input
          type="range"
          min="5"
          max="20"
          value={initial.thickness}
          onChange={(e) => setInitial({ thickness: Number(e.target.value) })}
          className="w-full"
        />
      </section>

      {/* Full Name Settings */}
      <section className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-700">Full Name</h3>

        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-4 cursor-pointer">
          <input
            type="checkbox"
            checked={fullName.skipFirstLetter}
            onChange={(e) => setFullName({ skipFirstLetter: e.target.checked })}
            className="h-4 w-4"
          />
          Skip first letter
        </label>

        <label className="block text-sm font-medium text-gray-700 mb-2">
          Font
        </label>
        <select
          value={fullName.fontFamily}
          onChange={(e) => setFullName({ fontFamily: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
        >
          {SCRIPT_FONTS.map((font) => (
            <option key={font.name} value={font.name}>
              {font.displayName}
            </option>
          ))}
        </select>

        <label className="block text-sm font-medium text-gray-700 mb-2">
          Height: {fullName.height}mm
        </label>
        <input
          type="range"
          min="20"
          max="80"
          value={fullName.height}
          onChange={(e) => setFullName({ height: Number(e.target.value) })}
          className="w-full mb-4"
        />

        <label className="block text-sm font-medium text-gray-700 mb-2">
          Thickness: {fullName.thickness}mm
        </label>
        <input
          type="range"
          min="3"
          max="15"
          value={fullName.thickness}
          onChange={(e) => setFullName({ thickness: Number(e.target.value) })}
          className="w-full mb-4"
        />

        <label className="block text-sm font-medium text-gray-700 mb-2">
          Horizontal Offset: {fullName.offsetX}mm
        </label>
        <input
          type="range"
          min="-50"
          max="50"
          value={fullName.offsetX}
          onChange={(e) => setFullName({ offsetX: Number(e.target.value) })}
          className="w-full mb-4"
        />

        <label className="block text-sm font-medium text-gray-700 mb-2">
          Vertical Offset: {fullName.offsetY}mm
        </label>
        <input
          type="range"
          min="-50"
          max="50"
          value={fullName.offsetY}
          onChange={(e) => setFullName({ offsetY: Number(e.target.value) })}
          className="w-full"
        />
      </section>

      {/* View Settings */}
      <section className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-700">
          View Settings
        </h3>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setViewMode("assembled")}
            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === "assembled"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Assembled
          </button>
          <button
            onClick={() => setViewMode("exploded")}
            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === "exploded"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Exploded
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setBackgroundMode("light")}
            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              backgroundMode === "light"
                ? "bg-gray-800 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Light BG
          </button>
          <button
            onClick={() => setBackgroundMode("dark")}
            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              backgroundMode === "dark"
                ? "bg-gray-800 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Dark BG
          </button>
        </div>
      </section>
    </div>
  );
}
