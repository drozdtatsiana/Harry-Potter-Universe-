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

 additionalScripts: [
  'app/js/gallery.js'
],

  pages: 'app/pages/*.html',

  components: 'app/components/**/*.html',

  fonts: 'app/fonts/*.ttf'

};


// ========================================
// SVG SPRITE
// ========================================

function sprites() {

  return src(paths.sprites, {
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

  // SCSS

  watch(paths.scss, styles);


  // IMAGES

  watch(paths.images, images);


  // SVG SPRITES

  watch(paths.sprites, sprites);


  // HTML

  watch([
    paths.pages,
    paths.components
  ], pages);


  // MAIN JAVASCRIPT

  watch(paths.js, scripts);


  // ADDITIONAL JAVASCRIPT

  watch(paths.additionalScripts).on(
    'change',
    browserSync.reload
  );


  // FONTS

  watch(paths.fonts, fonts);


  // HTML RELOAD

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

    // HTML PAGES

    'app/*.html',


    // MAIN JAVASCRIPT

    'app/js/main.min.js',


    // ADDITIONAL JAVASCRIPT

    ...paths.additionalScripts,


    // CSS STYLES

    'app/css/style.min.css',


    // IMAGES

    'app/images/**/*',


    // FONTS

    'app/fonts/*.woff2'

  ], {

    base: 'app',

    allowEmpty: false

  })

    .pipe(dest('dist'));

}


// ========================================
// BUILD ASSETS
// ========================================

const buildAssets = parallel(

  styles,

  images,

  sprites,

  scripts,

  pages,

  fonts

);


// ========================================
// EXPORT TASKS
// ========================================

exports.styles = styles;

exports.watching = watching;

exports.scripts = scripts;

exports.images = images;

exports.fonts = fonts;

exports.sprites = sprites;

exports.pages = pages;

exports.cleanDist = cleanDist;

exports.building = building;


// ========================================
// PRODUCTION BUILD
// ========================================

exports.build = series(

  cleanDist,

  buildAssets,

  building

);


// ========================================
// DEFAULT — DEVELOPMENT
// ========================================

exports.default = series(

  buildAssets,

  server,

  watching

);