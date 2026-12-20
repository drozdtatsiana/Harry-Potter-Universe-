
const {
  src,
  dest,
  watch,
  series,
  parallel
} = require('gulp');

const scss = require('gulp-sass')(require('sass'));
const browserSync = require('browser-sync').create();
const concat = require('gulp-concat');
const uglify = require('gulp-uglify-es').default;
const autoprefixer = require('gulp-autoprefixer');
const clean = require('gulp-clean');
const imagemin = require('gulp-imagemin');
const webp = require('gulp-webp');
const avif = require('gulp-avif');
const newer = require('gulp-newer');
const ttf2woff2 = require('gulp-ttf2woff2');
const include = require('gulp-include');
const svgstore = require('gulp-svgstore');


// ========================================
// PATHS
// ========================================

const paths = {

  images: 'app/images/src/**/*.{jpg,jpeg,png,gif}',

  sprites: 'app/images/sprite/*.svg',

  scss: 'app/scss/**/*.scss',

  styles: 'app/scss/style.scss',

  js: 'app/js/main.js',

  pages: 'app/pages/*.html',

  components: 'app/components/**/*.html',

  fonts: 'app/fonts/*.ttf'

};


// ========================================
// SVG SPRITE
// ========================================

function sprites() {
  return src('app/images/sprite/*.svg', {
    allowEmpty: false
  })
    .pipe(svgstore({
      inlineSvg: true
    }))
    .pipe(dest('app/images'))
    .pipe(browserSync.stream());
}
// ========================================
// HTML PAGES
// ========================================

function pages() {

  return src(paths.pages)

    .pipe(include({
      includePaths: 'app/components'
    }))

    .pipe(dest('app'))

    .pipe(browserSync.stream());

}


// ========================================
// FONTS
// ========================================

function fonts() {

  return src(paths.fonts)

    .pipe(ttf2woff2())

    .pipe(dest('app/fonts'));

}


// ========================================
// IMAGES — AVIF
// ========================================

function imagesAvif() {

  return src(paths.images, {
    base: 'app/images/src'
  })

    .pipe(newer({
      dest: 'app/images',
      ext: '.avif'
    }))

    .pipe(avif())

    .pipe(dest('app/images'));

}


// ========================================
// IMAGES — WEBP
// ========================================

function imagesWebp() {

  return src(paths.images, {
    base: 'app/images/src'
  })

    .pipe(newer({
      dest: 'app/images',
      ext: '.webp'
    }))

    .pipe(webp())

    .pipe(dest('app/images'));

}


// ========================================
// IMAGES — ORIGINAL
// ========================================

function imagesOriginal() {

  return src(paths.images, {
    base: 'app/images/src'
  })

    .pipe(newer('app/images'))

    .pipe(imagemin())

    .pipe(dest('app/images'))

    .pipe(browserSync.stream());

}


// ========================================
// IMAGES — ALL FORMATS
// ========================================

const images = parallel(
  imagesAvif,
  imagesWebp,
  imagesOriginal
);


// ========================================
// SCSS STYLES
// ========================================

function styles() {

  return src(paths.styles)

    .pipe(scss({
      outputStyle: 'compressed'
    }))

    .pipe(autoprefixer({
      overrideBrowserslist: ['last 10 versions'],
      grid: true
    }))

    .pipe(concat('style.min.css'))

    .pipe(dest('app/css'))

    .pipe(browserSync.stream());

}


// ========================================
// JAVASCRIPT
// ========================================

function scripts() {

  return src([
    'node_modules/swiper/swiper-bundle.js',
    paths.js
  ])

    .pipe(concat('main.min.js'))

    .pipe(uglify())

    .pipe(dest('app/js'))

    .pipe(browserSync.stream());

}


// ========================================
// BROWSER SYNC
// ========================================

function server(done) {

  browserSync.init({

    server: {
      baseDir: 'app/'
    },

    notify: false,
    open: true

  });

  done();

}


// ========================================
// WATCHING
// ========================================

function watching() {

  watch(paths.scss, styles);

  watch(paths.images, images);

  watch(paths.sprites, sprites);

  watch([
    paths.pages,
    paths.components
  ], pages);

  watch(paths.js, scripts);

  watch(paths.fonts, fonts);

  watch('app/*.html').on(
    'change',
    browserSync.reload
  );

}


// ========================================
// CLEAN DIST
// ========================================

function cleanDist() {

  return src('dist', {
    read: false,
    allowEmpty: true
  })

    .pipe(clean());

}


// ========================================
// BUILD DIST
// ========================================

function building() {

  return src([

    'app/*.html',

    'app/js/main.min.js',

    'app/css/style.min.css',

    'app/images/**/*',

    'app/fonts/*.woff2'

  ], {
    base: 'app',
    allowEmpty: true
  })

    .pipe(dest('dist'));

}


// ========================================
// BUILD
// ========================================

const buildAssets = parallel(
  styles,
  images,
  sprites,
  scripts,
  pages,
  fonts
);

exports.styles = styles;
exports.watching = watching;
exports.scripts = scripts;
exports.images = images;
exports.fonts = fonts;
exports.sprites = sprites;
exports.pages = pages;
exports.cleanDist = cleanDist;
exports.building = building;

exports.build = series(
  cleanDist,
  buildAssets,
  building
);


// ========================================
// DEFAULT
// ========================================

exports.default = series(

  parallel(
    styles,
    images,
    sprites,
    scripts,
    pages,
    fonts
  ),

  server,

  watching

);
