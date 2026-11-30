# Changelog

All notable changes to this project will be documented in this file.

## [0.17.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.16.0...v0.17.0) (2026-11-30)


### Features

* **api:** report unexpected errors to sentry ([b803df7](https://github.com/interdisciplinary-xyz/city-turfer/commit/b803df77aad992bc260e278ba3aa7d7fe8da826d))
* **app:** iOS store build for TestFlight under com.cityturfer.app ([9e602c6](https://github.com/interdisciplinary-xyz/city-turfer/commit/9e602c6b0cb8903aaf3200ccd03f90c8c5c95188))
* **app:** toasts and useAsyncAction for every async action the turfer starts ([f04717f](https://github.com/interdisciplinary-xyz/city-turfer/commit/f04717f76d6071be8bdf427128d80e57082da1d6))
* **claude:** every async request follows one rule, on every surface ([0cdbde5](https://github.com/interdisciplinary-xyz/city-turfer/commit/0cdbde5ff6987551c785620245dc487e3b28b0c3))
* **core:** error-scrub redacts e-mail addresses ([88adf3f](https://github.com/interdisciplinary-xyz/city-turfer/commit/88adf3f91f46a302ffce08c02adbc3107648a918))
* **core:** error-scrub strips personal data from error reports ([a814ebf](https://github.com/interdisciplinary-xyz/city-turfer/commit/a814ebf475f196ee228314bc3dd6343d133a8dc1))
* **health-sync:** apple health card follows the async action rule ([29019c9](https://github.com/interdisciplinary-xyz/city-turfer/commit/29019c9ff53dcdeb4c4b7ccd245fb9b7e8033295))
* **platform:** crash reporting in the app, on by default with an opt-out ([2322740](https://github.com/interdisciplinary-xyz/city-turfer/commit/23227408837c1f5e16de8c6a0135bfa4cac52eab))
* **route-planning:** plan a route on the turf map and follow it on Record ([4afdab0](https://github.com/interdisciplinary-xyz/city-turfer/commit/4afdab06114d24a1b24909df9d360814029dcddd))
* **route-planning:** planned route with street snapping behind consent ([ee31b2a](https://github.com/interdisciplinary-xyz/city-turfer/commit/ee31b2aaa3f89583a498badaad56e297ce614b09))
* **territory:** estimate the new turf a planned line would claim ([5ae67be](https://github.com/interdisciplinary-xyz/city-turfer/commit/5ae67bed2a96a91fcb2c5b72b4e6037759ef4291))
* **web:** homepage that explains what CityTurfer gives you ([00d73dd](https://github.com/interdisciplinary-xyz/city-turfer/commit/00d73dde6f77ba995cf14e5e772339df72528aaf))
* **web:** report unexpected portal errors to sentry, account pages only ([c183561](https://github.com/interdisciplinary-xyz/city-turfer/commit/c183561a65080a77f76e30eab168dfac548d59bb))


### Bug Fixes

* **activity-log:** show moving time only, drop elapsed from activity detail ([32a88d5](https://github.com/interdisciplinary-xyz/city-turfer/commit/32a88d5f2db8f7c48050fc74706c569949aadc14))
* **api:** turn off sentry data collection with the v11 dataCollection option ([f4f5df5](https://github.com/interdisciplinary-xyz/city-turfer/commit/f4f5df50bb82e63038a586b6345787074bef393c))
* **claude:** ask before device-diagnose.sh copies data off the iPhone ([6b79d09](https://github.com/interdisciplinary-xyz/city-turfer/commit/6b79d091d168eee4472bbb41ac1cddda2f71825e))
* **docs:** keep the old iOS app's data safe across the TestFlight bundle id ([8de5bc4](https://github.com/interdisciplinary-xyz/city-turfer/commit/8de5bc41fc0c1c2b78b3743e05179d0edfda42b9)), closes [#235](https://github.com/interdisciplinary-xyz/city-turfer/issues/235) [#236](https://github.com/interdisciplinary-xyz/city-turfer/issues/236)
* **docs:** record the founder's move to com.cityturfer.app and keep phone copies per app ([67c15f2](https://github.com/interdisciplinary-xyz/city-turfer/commit/67c15f227ff0aa5c4e28821cbf75df85e742c47f)), closes [#7](https://github.com/interdisciplinary-xyz/city-turfer/issues/7)
* **docs:** spell out the old app's re-sign and a backup signal the app shows ([4f70b94](https://github.com/interdisciplinary-xyz/city-turfer/commit/4f70b948df7fbbca01ec733c97dfb50308aba7b5)), closes [#237](https://github.com/interdisciplinary-xyz/city-turfer/issues/237) [#7](https://github.com/interdisciplinary-xyz/city-turfer/issues/7)
* **platform:** app crash reports start only with an eu-region dsn ([faf29c2](https://github.com/interdisciplinary-xyz/city-turfer/commit/faf29c2409652c10de37d4020e99103446ce201d))
* **platform:** crash reports send errors only, never routine location errors ([2716d93](https://github.com/interdisciplinary-xyz/city-turfer/commit/2716d93b2724b40b5d2798e9d024053d6973f699))
* **recording:** live moving time matches the saved activity ([0eff967](https://github.com/interdisciplinary-xyz/city-turfer/commit/0eff967206b279684e00e0481e746825049e6a25))
* **recording:** the record screen clock counts moving time only ([bf19d98](https://github.com/interdisciplinary-xyz/city-turfer/commit/bf19d9826608f5bb2e706c77d12237627603be17))
* **route-planning:** honest consent copy and correct polish ([0e1c534](https://github.com/interdisciplinary-xyz/city-turfer/commit/0e1c53445fc5335e23703abbb1c409c277846090))
* **route-planning:** retry unroutable runs leg by leg, one gate for the osm router ([8e108d2](https://github.com/interdisciplinary-xyz/city-turfer/commit/8e108d286bdda603643451cb3c71e3c5ebd6ea13))
* **web:** homepage copy promises only what the app does ([6bded67](https://github.com/interdisciplinary-xyz/city-turfer/commit/6bded67e33090c2f267b3927cb795c029642d3d5))
* **web:** honest join and testing copy, centred blocks, footer rows ([da57f3d](https://github.com/interdisciplinary-xyz/city-turfer/commit/da57f3db403ee5d184182f969f52eb5e5a680ca9))
* **web:** portal e2e and docs say moving time, no elapsed ([135fb86](https://github.com/interdisciplinary-xyz/city-turfer/commit/135fb8694cee3a0c80279abae38e955a4a596f02))


### Documentation

* **docs:** close the v0.15.0 and v0.16.0 logs and start v0.17.0 ([5ad242f](https://github.com/interdisciplinary-xyz/city-turfer/commit/5ad242f268ec6bf8c7f764b492a13d5d72aad9cc)), closes [#229](https://github.com/interdisciplinary-xyz/city-turfer/issues/229)
* **plans:** copy deck in english and polish for the value homepage ([a61c4ac](https://github.com/interdisciplinary-xyz/city-turfer/commit/a61c4ac0df2ed8b574264a52bde7a36f42431ca8))
* **plans:** first TestFlight release plan ([0497571](https://github.com/interdisciplinary-xyz/city-turfer/commit/0497571b7949ca08432746b9f48a233d973d64de))
* **plans:** homepage that explains the value, section by section ([7dc6e04](https://github.com/interdisciplinary-xyz/city-turfer/commit/7dc6e04a00335a03f5df87f8229a44189b354ea8))
* **plans:** route planner plan matches the code ([48313c2](https://github.com/interdisciplinary-xyz/city-turfer/commit/48313c229ef428c2399d961a8a515d3843dde464))
* **plans:** route planner, slice 1 tap waypoints ([ab7fb26](https://github.com/interdisciplinary-xyz/city-turfer/commit/ab7fb26936a0a1f6bb1fda8292675eb11a4afc79))
* **product:** refresh the feature scope against scope/v0.17.0 ([64bf927](https://github.com/interdisciplinary-xyz/city-turfer/commit/64bf9278fd9589b15a0df044da6d84af67cd86a3))
* route planning in the context map, probe counts and index ([3efc18d](https://github.com/interdisciplinary-xyz/city-turfer/commit/3efc18d604db25e0349e878f27622fee19801d79))
* **web:** crash reports in the portal's privacy and data notice ([867d1aa](https://github.com/interdisciplinary-xyz/city-turfer/commit/867d1aad989f965f024e5beee5fbd9b30eeaaa0f))
* website docs describe the value homepage ([b4f8bdc](https://github.com/interdisciplinary-xyz/city-turfer/commit/b4f8bdccbb4ea5db0ba925c87bf00d1e59e5c4a1))


### Tests

* **web:** landing honesty reads the faq, reduced motion covers data-anim, closed run chained ([bcf7a05](https://github.com/interdisciplinary-xyz/city-turfer/commit/bcf7a05f1344aef561538f01bf7528fa54ff67e3))

## [0.16.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.15.0...v0.16.0) (2026-11-13)


### Features

* **app:** share photo of an activity ([e0b3fb4](https://github.com/interdisciplinary-xyz/city-turfer/commit/e0b3fb4b11fa6542154452144313e839dc8ae6c3))
* **claude:** add art-director-specialist agent ([aebca1b](https://github.com/interdisciplinary-xyz/city-turfer/commit/aebca1bf233c518e1d7a77cbfbd1e427cb03b5c7))
* **web:** header links to every home section ([ff629f1](https://github.com/interdisciplinary-xyz/city-turfer/commit/ff629f1e0d03731e8dc5689628b6f6ad68e31443))
* **web:** show only the header and the hero on the homepage ([92dfc53](https://github.com/interdisciplinary-xyz/city-turfer/commit/92dfc53c0493d42eded8f3fa2a733b7f3aa745b4))


### Bug Fixes

* **app:** block unused storage permissions and guard Share against double taps ([a6bdbf7](https://github.com/interdisciplinary-xyz/city-turfer/commit/a6bdbf736d4ca7ee63ffe96d8e38ce597912d246))
* **app:** sweep Android share cards after an hour instead of deleting on share ([d96bbcd](https://github.com/interdisciplinary-xyz/city-turfer/commit/d96bbcd0397104003ecdf633b41537bb0c86c2ee))
* **app:** take photo on Android 7-9 and keep share cards off external storage ([396aaf3](https://github.com/interdisciplinary-xyz/city-turfer/commit/396aaf3fafb86757047eda2f0bf5cee7bc75d9c7))
* **web:** homepage accessibility fixes ([71e019f](https://github.com/interdisciplinary-xyz/city-turfer/commit/71e019f71749957b77355e68ac51743d3a31203c))
* **web:** keep the focus ring on the picked turf step in high contrast ([6375ab9](https://github.com/interdisciplinary-xyz/city-turfer/commit/6375ab92bfa9b0fcd4b9ab8b03e85df81c32247f))


### Performance

* **web:** show the hero headline at first paint ([66a0caf](https://github.com/interdisciplinary-xyz/city-turfer/commit/66a0cafafa3459ab9ec4cbbd5f8df710e42d0157))


### Documentation

* **claude:** name the page loader as the source of the loaded class ([ebf0d64](https://github.com/interdisciplinary-xyz/city-turfer/commit/ebf0d645d4abdc3e6515bb7cbb62800cc3c0854e))
* **e2e:** full path to the share-photo fixture image ([5b95076](https://github.com/interdisciplinary-xyz/city-turfer/commit/5b9507674b63295347354cd089fb28d71adf29e2))
* **product:** add the product feature scope ([9f91855](https://github.com/interdisciplinary-xyz/city-turfer/commit/9f918554eb57a9b512038c5f1481beccd5bae623))
* **product:** define the feature scope ([cca34a5](https://github.com/interdisciplinary-xyz/city-turfer/commit/cca34a5055a3d22d9ee3c88d61027bd31ede0df4))
* **release:** publish demo-data screenshots in release PRs ([9902e25](https://github.com/interdisciplinary-xyz/city-turfer/commit/9902e255ffd3460b541c154f32705a7b4cd57c1c))
* share-photo plan matches the app; e2e flow counts 19 -> 21 ([bf8d72b](https://github.com/interdisciplinary-xyz/city-turfer/commit/bf8d72b8a939839ed562a376666f0f0e91843da9))


### Tests

* **e2e:** seed a photo before the share-photo flow opens the picker ([906def7](https://github.com/interdisciplinary-xyz/city-turfer/commit/906def7268cfc683986c92d08ba525031048355a))
* **e2e:** wait on the share prompt id and split the too-short finish subflow ([032db50](https://github.com/interdisciplinary-xyz/city-turfer/commit/032db5049ad940fe715f66dc107516cfedb299c4))

## [0.15.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.14.0...v0.15.0) (2026-11-10)


### Features

* **app:** current city card on the dashboard ([61690a5](https://github.com/interdisciplinary-xyz/city-turfer/commit/61690a5c7489981eb80cf7199b9be4f2c216d3a0))
* **core:** query activity starts and moving time in a time range ([d5a84dc](https://github.com/interdisciplinary-xyz/city-turfer/commit/d5a84dc0b6c29fb052ddb79ba63f99cd2aba2d38))
* **goals:** add a daily goal in minutes with a streak ([cfa7bd2](https://github.com/interdisciplinary-xyz/city-turfer/commit/cfa7bd2ca5a82a55df27f10aac96b0ed0bfd4809))
* **territory:** progress bar with the turf share on each district row ([983d829](https://github.com/interdisciplinary-xyz/city-turfer/commit/983d8291b3e56efb169db4834b5471738c0b14f1))
* **ui:** add ProgressBar and DayStrip components ([a2247ae](https://github.com/interdisciplinary-xyz/city-turfer/commit/a2247ae322e51f728ad15ab27a64653022ad74a3))
* **web:** a calmer hero ([846a63c](https://github.com/interdisciplinary-xyz/city-turfer/commit/846a63c79424fca6388b65164c7c910037d5487a))
* **web:** a compact hero on tablets ([db2d8f8](https://github.com/interdisciplinary-xyz/city-turfer/commit/db2d8f8284a14cf6c86ff8bc774992961b557aee))
* **web:** merge the homepage into fewer sections ([abe68b1](https://github.com/interdisciplinary-xyz/city-turfer/commit/abe68b136652ee25af4d6facff2586022ff25614))
* **web:** one button system ([2a6ea03](https://github.com/interdisciplinary-xyz/city-turfer/commit/2a6ea0368d0eeda3f3ead662ca5ff2351c72c4f4))
* **web:** one card style and no orphan grids ([5ad49e3](https://github.com/interdisciplinary-xyz/city-turfer/commit/5ad49e30aff09213f6b39cf2a9a6b8bcd3214816))
* **web:** one content width ([1a70702](https://github.com/interdisciplinary-xyz/city-turfer/commit/1a70702ba8a1cb657d5b689503d4d390a2f17530))
* **web:** one heading for every homepage section ([22f3539](https://github.com/interdisciplinary-xyz/city-turfer/commit/22f353969432d29a530ab704c73eec96b7f56e85))
* **web:** one outline icon set for the marketing pages ([b397a59](https://github.com/interdisciplinary-xyz/city-turfer/commit/b397a59307f293d25f5403674c930dddcad49da7))
* **web:** one spacing rhythm with faint bands, a real footer, a trust row ([d42f9c8](https://github.com/interdisciplinary-xyz/city-turfer/commit/d42f9c87e64a5f7b60c78bd9d41524e7333cfe6e))
* **web:** scroll-in for section heads and cards ([4c73ee9](https://github.com/interdisciplinary-xyz/city-turfer/commit/4c73ee9582f33cb1f574c3fd9efaa1b92bfac298))
* **web:** section links in the header from 1024 px ([4f7298f](https://github.com/interdisciplinary-xyz/city-turfer/commit/4f7298f9ddae3b2b528230a0e3e513449d1c453a))
* **web:** the marketing icon set in the audience, step chips and highlight cards ([ff56201](https://github.com/interdisciplinary-xyz/city-turfer/commit/ff562011c7bc589dff1056ef9fadcf507df629e6))
* **web:** tidy the homepage after founder review ([660bfd5](https://github.com/interdisciplinary-xyz/city-turfer/commit/660bfd504e0ed5a99e2ad95f4c26941c39f7176f))


### Bug Fixes

* **goals:** polish the card and copy, test the editor and midnight ([d039b5e](https://github.com/interdisciplinary-xyz/city-turfer/commit/d039b5e159ef66735f13c87d790b4ac45b39970d))
* **goals:** save same-day changes and read history only for a long streak ([0799891](https://github.com/interdisciplinary-xyz/city-turfer/commit/079989124cec6d0b1a29c9dd5f61b49daba4a1d5)), closes [#214](https://github.com/interdisciplinary-xyz/city-turfer/issues/214)
* **health-sync:** import only workouts that end after Apple Health was connected ([1fa198f](https://github.com/interdisciplinary-xyz/city-turfer/commit/1fa198f36365654736aacb51cb12d13e27326bef))
* **health-sync:** keep linked workouts and the before-connect count out of the way ([5597775](https://github.com/interdisciplinary-xyz/city-turfer/commit/5597775eecbae8d70032a049f02d802b063d2f26))
* **territory:** read the city card's top districts to VoiceOver ([52506f7](https://github.com/interdisciplinary-xyz/city-turfer/commit/52506f7b5ebe5c5ac3a3b9cddc266aa7ebc9f2f7))
* **ui:** make a day without a goal visible in the day strip ([b04c26f](https://github.com/interdisciplinary-xyz/city-turfer/commit/b04c26fd971bd15f5ac7384f9178a2c3468d19df))
* **web:** badge icon gets a big star so it no longer reads as record ([1221930](https://github.com/interdisciplinary-xyz/city-turfer/commit/1221930525cbb9ae199b3986c38286078a1c1fde))
* **web:** cell icon uses the mark's own geometry ([f9493bf](https://github.com/interdisciplinary-xyz/city-turfer/commit/f9493bfddbd981964f2a8913ac2fb1074fca6420))
* **web:** copy from the review ([3ed12ad](https://github.com/interdisciplinary-xyz/city-turfer/commit/3ed12adf79ae2cbd46eed9a7c70dcd3915a48e64))
* **web:** credit OpenStreetMap on the map, lighter phone spacing, black APK button ([c1642b7](https://github.com/interdisciplinary-xyz/city-turfer/commit/c1642b708b765820f2f6d78a6e4862bb6274852a))
* **web:** even optical size for walk, run and ride ([320009b](https://github.com/interdisciplinary-xyz/city-turfer/commit/320009b2264fd53a9acd3231d5edb825c6bf0bc7))
* **web:** icon contrast test reads its tokens from marketing-icon.css ([35f136a](https://github.com/interdisciplinary-xyz/city-turfer/commit/35f136a89cb3aa0d8286ecfe3ee95f16b21c8982))
* **web:** keep the Polish tagline on two lines at desktop width ([238a561](https://github.com/interdisciplinary-xyz/city-turfer/commit/238a561a8b9cec0f17d3ea59914eef4ed624ef1d))
* **web:** keep turf-demo.data.json as the generator writes it ([274142d](https://github.com/interdisciplinary-xyz/city-turfer/commit/274142d556fde0fdf813d785cb36a2ff183bd6c1))
* **web:** labelled icons carry aria-label only, no <title> ([68c9de9](https://github.com/interdisciplinary-xyz/city-turfer/commit/68c9de99dfcbf84eafe6fd7e5ccd9519bbd742be))
* **web:** make the Polish header link's name match its text ([c90ddc4](https://github.com/interdisciplinary-xyz/city-turfer/commit/c90ddc46efbe012c57dfd6b752faa52c89b95102))
* **web:** match the portal's primary button to the homepage pill ([7a2aa78](https://github.com/interdisciplinary-xyz/city-turfer/commit/7a2aa7854e4e8d51e6d0a7f68ca26cabbfe254a2))
* **web:** one pink pill in the header, and the review's smaller fixes ([d18f6db](https://github.com/interdisciplinary-xyz/city-turfer/commit/d18f6db53e30fd66d9bd8bc7cc6bd965d53a3f2c))
* **web:** regenerate turf-demo.data.json (Prettier had reformatted it again) ([fc9bb53](https://github.com/interdisciplinary-xyz/city-turfer/commit/fc9bb53aa12754273340e2fca26f00b41708fe37))
* **web:** repeat icon is a loop coming back to its point, not sync ([946fa1b](https://github.com/interdisciplinary-xyz/city-turfer/commit/946fa1b5595f50646145fbfbb93cff1eda07fecf))
* **web:** say the same about Apple Health in both sections ([e4d9677](https://github.com/interdisciplinary-xyz/city-turfer/commit/e4d9677c9432ba80dd17ecb402dac81be6f2369d))
* **web:** stop the homepage overflowing sideways at 320 px ([3ee4374](https://github.com/interdisciplinary-xyz/city-turfer/commit/3ee4374a6c8f50341f372fec1460250db1b3d82f))
* **web:** tighten the domain rules from the [#216](https://github.com/interdisciplinary-xyz/city-turfer/issues/216) review ([604f728](https://github.com/interdisciplinary-xyz/city-turfer/commit/604f72810a0304a9650058be55c960895606fca9))


### Performance

* **web:** drop Barlow Medium, which no CSS asks for ([4462786](https://github.com/interdisciplinary-xyz/city-turfer/commit/44627869403fc7cb69040129c6cf49a93aa7e39d))


### Refactoring

* **web:** drop the check and infinity icons the page never uses ([c186718](https://github.com/interdisciplinary-xyz/city-turfer/commit/c18671877bb714f65c207d1587f81e4833f6c22f))
* **web:** split apps/web/src into domains ([dad567f](https://github.com/interdisciplinary-xyz/city-turfer/commit/dad567fcb0792fc381f532a3fbeb37fc2ae3ef32))


### Documentation

* **brand:** the website's primary buttons are black, pink is the app accent ([8f0734e](https://github.com/interdisciplinary-xyz/city-turfer/commit/8f0734e461e4778efb2e018073075c5752c58a1e))
* **claude:** teach the apple-health skill the import start date ([1736290](https://github.com/interdisciplinary-xyz/city-turfer/commit/1736290b6af6762e3396a7f45eea3f69b769d127))
* **docs:** describe the Apple Health import from the moment of connecting ([8e36a13](https://github.com/interdisciplinary-xyz/city-turfer/commit/8e36a1388a9789057c19016d551a54b4726e7dec))
* **docs:** update all docs for v0.15.0 and close the v0.14.0 log ([7929d67](https://github.com/interdisciplinary-xyz/city-turfer/commit/7929d67a32e17f9a98daeb8d8d08e5995918af7c)), closes [#209](https://github.com/interdisciplinary-xyz/city-turfer/issues/209) [#7](https://github.com/interdisciplinary-xyz/city-turfer/issues/7)
* **docs:** update all docs for v0.15.0 before promotion ([e17a0a7](https://github.com/interdisciplinary-xyz/city-turfer/commit/e17a0a7828ac53307061160cf08b97d477a12f74)), closes [#209](https://github.com/interdisciplinary-xyz/city-turfer/issues/209) [-#218](https://github.com/interdisciplinary-xyz/-/issues/218) [#213](https://github.com/interdisciplinary-xyz/city-turfer/issues/213) [#7](https://github.com/interdisciplinary-xyz/city-turfer/issues/7)
* **health-sync:** record that the Apple Health import starts on the day it is connected ([a717eb9](https://github.com/interdisciplinary-xyz/city-turfer/commit/a717eb9a13e6c239774f2fd328bff85645def405))
* plan the daily goal and record the Goals context ([db74360](https://github.com/interdisciplinary-xyz/city-turfer/commit/db74360019d96049d63fa8b7a71690e4aabf0b47))
* **product:** exact section counts in the homepage tidy note ([ebbd4bf](https://github.com/interdisciplinary-xyz/city-turfer/commit/ebbd4bf71030b74b70d1b3bbd8d625a706aa072a)), closes [#212](https://github.com/interdisciplinary-xyz/city-turfer/issues/212)
* **product:** product-manager note on the homepage tidy-up ([fa93c52](https://github.com/interdisciplinary-xyz/city-turfer/commit/fa93c52413141d01444f86af9fd39cf892aaf35f))
* record the daily goal in features, brief and plan ([a8343d7](https://github.com/interdisciplinary-xyz/city-turfer/commit/a8343d7061e27c3fe8265012b7431004f12dfb13))
* **storybook:** icon story adds the 48 px size ([be8bc2c](https://github.com/interdisciplinary-xyz/city-turfer/commit/be8bc2c803bfa886edf52047707adc535f970924))
* **web:** plan the homepage tidy-up in three phases ([0eb4e55](https://github.com/interdisciplinary-xyz/city-turfer/commit/0eb4e55792b4b0d1b2499dac9a82d993fcd089d3))


### Tests

* **api:** keep the session-cookie turf test on the harness clock ([e1e2aea](https://github.com/interdisciplinary-xyz/city-turfer/commit/e1e2aeab2dbeee4c80e231e07fd5341b708ae6dc))
* **api:** keep the session-cookie turf test on the harness clock ([dde7f31](https://github.com/interdisciplinary-xyz/city-turfer/commit/dde7f312f79b366708bf1d130da58c9ea30e9a68))
* **api:** keep the turf cookie test on the harness clock ([3c7a224](https://github.com/interdisciplinary-xyz/city-turfer/commit/3c7a22497407ad6344097b4d8cdbdb8670c8b9ca))
* **api:** use the same cookie-test fix as feat/web-homepage-polish ([800ada2](https://github.com/interdisciplinary-xyz/city-turfer/commit/800ada2a7ab832d79eac0d11bd665686e6aa7816))
* **e2e:** add the daily goal flow ([cc1af67](https://github.com/interdisciplinary-xyz/city-turfer/commit/cc1af67dbdfd3128dac5cf5fcc137b59c9bbf1cd))
* **e2e:** flow 18 checks the row share and the current city card ([3663a33](https://github.com/interdisciplinary-xyz/city-turfer/commit/3663a334f0799a6cd0d252b76535b97d8c6cec3d))
* **e2e:** wait for the goal editor and scroll before each check ([3b6eabe](https://github.com/interdisciplinary-xyz/city-turfer/commit/3b6eabefbe33e1b0d00d98aa08f24667172bc241))
* **web:** build the e2e export with a dummy waitlist, and refuse one without ([15c6b71](https://github.com/interdisciplinary-xyz/city-turfer/commit/15c6b7123e315ae5e176b7d21d63dbe450938f01))
* **web:** stronger landing checks (review of [#213](https://github.com/interdisciplinary-xyz/city-turfer/issues/213)) ([8eb2f69](https://github.com/interdisciplinary-xyz/city-turfer/commit/8eb2f691cf7629dff8f9ee71ca60cc78f403ad31))


### CI/CD

* **tooling:** check commit naming on docs-only changes too ([0c04131](https://github.com/interdisciplinary-xyz/city-turfer/commit/0c04131c2a2eb60bb57e1a0f92a8ac3c0a62a5c1)), closes [#212](https://github.com/interdisciplinary-xyz/city-turfer/issues/212)
* **tooling:** skip the two [#212](https://github.com/interdisciplinary-xyz/city-turfer/issues/212) commits with long lines in commitlint ([17eecd1](https://github.com/interdisciplinary-xyz/city-turfer/commit/17eecd1ff8f6e177d868f60d5ad56f5946e7ebc1))

## [0.14.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.13.0...v0.14.0) (2026-10-31)


### Features

* **admin:** serve the staff admin under /admin ([a7d2e10](https://github.com/interdisciplinary-xyz/city-turfer/commit/a7d2e1029c26a52aeaf71804ec6a8402432a4fef))
* **brand:** lighter secondary text on dark ([e25da7f](https://github.com/interdisciplinary-xyz/city-turfer/commit/e25da7f8ee380c1d9fd27723eeb28fe85ae9de2e))
* **brand:** one solid colour for the wordmark ([b53f39c](https://github.com/interdisciplinary-xyz/city-turfer/commit/b53f39ced97c0fcf3055345c9e2a25f373f4857e))
* **brand:** secondary text a step closer to white ([d58b641](https://github.com/interdisciplinary-xyz/city-turfer/commit/d58b641197da185434a3066d74baa9c0eaa327fd))
* **brand:** secondary text closer to white ([2900ff8](https://github.com/interdisciplinary-xyz/city-turfer/commit/2900ff8cebe71a9ee5b5690767f342e862e5e445))
* **brand:** set the wordmark in anton ([54350fa](https://github.com/interdisciplinary-xyz/city-turfer/commit/54350faa65708843954e5410563eee7e0608130e))
* **territory:** districts modal with turf per district ([09ea8de](https://github.com/interdisciplinary-xyz/city-turfer/commit/09ea8de980424d26d823904ffcedd3d714026a2b))
* **territory:** stop a district read whose caller has moved on ([556dccc](https://github.com/interdisciplinary-xyz/city-turfer/commit/556dcccefea8699c87e354d2071dca3e77eb4e5b))
* **web:** drop sign in and create account from the site header ([a99a1de](https://github.com/interdisciplinary-xyz/city-turfer/commit/a99a1de6c42b307db57d7d1d8f3571af4a55f3d5))
* **web:** hero phones show coded app screens on a 390x844 canvas ([f24e7aa](https://github.com/interdisciplinary-xyz/city-turfer/commit/f24e7aa7833e5a8c862ccee30a9b6f71741fbe7b))
* **web:** homepage sections with a street-glow turf demo ([3749e7b](https://github.com/interdisciplinary-xyz/city-turfer/commit/3749e7b69ad0b80306bfb95a42b133544b0825ed))
* **web:** light website so the app's dark screens stand out ([b6c9c91](https://github.com/interdisciplinary-xyz/city-turfer/commit/b6c9c91117acffe9ea96eb4228f7ff07e9411996))
* **web:** street map of the visitor's city behind the hero ([fac286c](https://github.com/interdisciplinary-xyz/city-turfer/commit/fac286c3114c6623af032fac415c330fe2ee2bbe))


### Bug Fixes

* **admin:** address review of the /admin basePath and dev proxy ([7d7cab2](https://github.com/interdisciplinary-xyz/city-turfer/commit/7d7cab25881dd6f44c875e331826f75e55409f53))
* **app:** cancel superseded district reads from the Districts screen ([fa0c9d0](https://github.com/interdisciplinary-xyz/city-turfer/commit/fa0c9d0a9892d6ca11c15bcd39ebfb0646542263))
* **app:** no-turf copy in Polish in the brand voice ([558976a](https://github.com/interdisciplinary-xyz/city-turfer/commit/558976ab315e544cb7916c89ed58244133ecf431))
* **brand:** contrast guard reads the light web scheme, pin the scheme constants ([2c32119](https://github.com/interdisciplinary-xyz/city-turfer/commit/2c32119ce2d37cd60368cef018bbae534ff8af2a))
* **claude:** push guard reads heads/ and @, asks before release/* and old scopes ([8bd4b9b](https://github.com/interdisciplinary-xyz/city-turfer/commit/8bd4b9bde43e4a767512cf5cde880d212c8b79ed)), closes [#194](https://github.com/interdisciplinary-xyz/city-turfer/issues/194)
* **territory:** complete district data with shared borders and fair areas ([1f43c55](https://github.com/interdisciplinary-xyz/city-turfer/commit/1f43c55366892129c09943cb3229d1e656ee5f9a))
* **territory:** district index in typed arrays, superseded reads stop ([c0efe1c](https://github.com/interdisciplinary-xyz/city-turfer/commit/c0efe1c649d06e0c1ee2182961e5cc7004841f3e))
* **territory:** districts screen review fixes ([c8d6778](https://github.com/interdisciplinary-xyz/city-turfer/commit/c8d67784b4343d0882873199685a50081969f4ac))
* **territory:** polish no-turf hint says districts light up ([f21f7c5](https://github.com/interdisciplinary-xyz/city-turfer/commit/f21f7c5ea80128e4676a1418e2eee5983abae750))
* **tooling:** app tests rerun when packages/core or brand change ([f77fa33](https://github.com/interdisciplinary-xyz/city-turfer/commit/f77fa336ffcb13dde4dd465d659e40289d1989a5))
* **tooling:** only digits after a hash make an issue ref in the changelog ([6fc6fae](https://github.com/interdisciplinary-xyz/city-turfer/commit/6fc6faeb7bf94b8d4c089981339fdf4c32c2a37d))
* **web:** address homepage review findings ([cc63698](https://github.com/interdisciplinary-xyz/city-turfer/commit/cc63698c99731799b9d9ccc6c52ebd7bd162f5d4))
* **web:** copy fixes for the highlights, the Polish FAQ and audience lines; hero city cased by CSS ([28b7d74](https://github.com/interdisciplinary-xyz/city-turfer/commit/28b7d747b6154cc702b6fbc61aa6049484e8186d))
* **web:** dependency rules keep @cityturfer/core/districts out of apps/web ([c57abcf](https://github.com/interdisciplinary-xyz/city-turfer/commit/c57abcf0a5faa94e7ce724481da0861b9dc1ed3a))
* **web:** dev admin proxy forwards only payload-* cookies and no Authorization ([7447eb9](https://github.com/interdisciplinary-xyz/city-turfer/commit/7447eb9e0862a9e5c84693f2f431902574c51e3c))
* **web:** drop the unused binding in the admin header filter ([2133453](https://github.com/interdisciplinary-xyz/city-turfer/commit/2133453b1a654a9d93b6ea73848fe560066f6c62))
* **web:** hero logo and wordmark twice as big ([f1639fe](https://github.com/interdisciplinary-xyz/city-turfer/commit/f1639fe3dc8cb1d8a33039e493cd19582557c5d2))
* **web:** hero map keeps core off the public page and text at AA ([ea05f24](https://github.com/interdisciplinary-xyz/city-turfer/commit/ea05f24ba074cea73a6420ba0a023cf5cfdca6a4))
* **web:** keep at least 120px above the hero phones on desktop ([6cf19ba](https://github.com/interdisciplinary-xyz/city-turfer/commit/6cf19ba150fb50f6b58a3fcf316c7a6fb790b693))
* **web:** night panels for turf pieces, white portal header, hover contrast, stale copy ([2a63e2d](https://github.com/interdisciplinary-xyz/city-turfer/commit/2a63e2d8a47bf4272c1b19e9af7699b0abe6da2f))
* **web:** street demo is a night panel; caption and Replay stay on the light page ([9f83aab](https://github.com/interdisciplinary-xyz/city-turfer/commit/9f83aabdca0088f5d6de6823df454b07d652ec83))


### Performance

* **api:** drop the un-indexed overlap filter from the turf release ([5fb72a1](https://github.com/interdisciplinary-xyz/city-turfer/commit/5fb72a19ebb3d920972f0f48cf46a1e439ec4e65))
* **core:** keep the district index in flat typed arrays, one city cached ([29df172](https://github.com/interdisciplinary-xyz/city-turfer/commit/29df1723c3e050343af91d55004c09d3395b8bf1))


### Refactoring

* **app:** move the Districts screen's selection into a tested reducer ([aa2971d](https://github.com/interdisciplinary-xyz/city-turfer/commit/aa2971d4f805975553a47843a07858766bdf1584))


### Documentation

* **claude:** allow small changes straight to the scope branch ([a390d05](https://github.com/interdisciplinary-xyz/city-turfer/commit/a390d05a6b8fc46cea088de1c1dd73881f5b98ae))
* **claude:** one denylist for small changes, full gate and review before the push ([329bf3d](https://github.com/interdisciplinary-xyz/city-turfer/commit/329bf3d7980d66b92d373ab2333e20b1bec5eaf4))
* **claude:** point the branch-policy line to the full gate and review ([5b4955d](https://github.com/interdisciplinary-xyz/city-turfer/commit/5b4955dced503d319be195b91e874e5acbc9a55f))
* **claude:** skills describe Districts and the app-only districts entry ([c0dbf1b](https://github.com/interdisciplinary-xyz/city-turfer/commit/c0dbf1bfe6a3035593bd91dfddd0fbe768ef794a))
* **claude:** website is light, four scheme constants in the rulebook ([70c390d](https://github.com/interdisciplinary-xyz/city-turfer/commit/70c390da12ed26150a1e7ae3d8946a70f2bc7ba1))
* design-system and typography records match the current brand ([c9c925d](https://github.com/interdisciplinary-xyz/city-turfer/commit/c9c925d9169621dde86d9a3fa33cc2598547a1cd))
* **docs:** update all docs for v0.14.0 after the release review fixes ([0b0b572](https://github.com/interdisciplinary-xyz/city-turfer/commit/0b0b572e5f9c3bf2311c680baabab88d4bbd84ac)), closes [#199](https://github.com/interdisciplinary-xyz/city-turfer/issues/199) [-#205](https://github.com/interdisciplinary-xyz/-/issues/205) [#200](https://github.com/interdisciplinary-xyz/city-turfer/issues/200)
* light website decision lists what merging accepts, dark-site superseded in part ([e61ae5d](https://github.com/interdisciplinary-xyz/city-turfer/commit/e61ae5d0d564bc62d972c17e829facb3304ec72e))
* **territory:** districts plan matches the fixed data ([7c661a6](https://github.com/interdisciplinary-xyz/city-turfer/commit/7c661a6f1727b45e23ed66875eb8e854a7ce1d68))
* **territory:** districts plan, feature list and probe counts ([b929044](https://github.com/interdisciplinary-xyz/city-turfer/commit/b929044fb85059960458a37dde983d2edd17c579))
* update all docs for v0.14.0 ([70deac1](https://github.com/interdisciplinary-xyz/city-turfer/commit/70deac1bda8f22919e7edf77d80ccd02de9b6ef8)), closes [#198](https://github.com/interdisciplinary-xyz/city-turfer/issues/198)
* valid frontmatter for the light website decision, full admin-path path ([e2fb075](https://github.com/interdisciplinary-xyz/city-turfer/commit/e2fb075459a0bc9a075dc855b66d8ef3655ad7bc))
* **web:** homepage sections plan and index ([8de2144](https://github.com/interdisciplinary-xyz/city-turfer/commit/8de2144ac76774eef5f7581f799cb67c2e0d3af7))


### Tests

* **api:** pin turf claim and release on the median of three runs ([491bd80](https://github.com/interdisciplinary-xyz/city-turfer/commit/491bd80379a625d35fbbee27e2f361cb6f36e4ce))
* **e2e:** districts flow checks turf in Warsaw and the map tap ([a1457fb](https://github.com/interdisciplinary-xyz/city-turfer/commit/a1457fb9ec33543bbe4b4d305139425b52b63a9e))
* **e2e:** flow 18 asserts districts that hold turf ([55e027d](https://github.com/interdisciplinary-xyz/city-turfer/commit/55e027d30fa27b657cc852c4a9b2856d0a232131))
* **e2e:** submit number-pad codes with Enter, flow 08 signs in itself ([4e0fa5d](https://github.com/interdisciplinary-xyz/city-turfer/commit/4e0fa5d40c01a65fe3674adf4da4a898fc41d357))
* **territory:** useDistricts re-reads on new turf and aborts stale reads ([2971e22](https://github.com/interdisciplinary-xyz/city-turfer/commit/2971e22010ce6aa1a42cf78c6b8377363c5d6c62))
* **web:** hold the demo's final frame for 1.5 s, scan .screens with axe, drop networkidle on Back ([1e1536b](https://github.com/interdisciplinary-xyz/city-turfer/commit/1e1536b1ef82c027471778533da771534ce8c738))


### CI/CD

* run CI on pushes to scope/** ([c670c2b](https://github.com/interdisciplinary-xyz/city-turfer/commit/c670c2bbf3910cb96f3e109e592de51a55820b66))

## [0.13.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.12.0...v0.13.0) (2026-10-26)


### Bug Fixes

* **territory:** turf this week counts from local Monday, like the week card ([ff242a7](https://github.com/interdisciplinary-xyz/city-turfer/commit/ff242a75ad277d6be3bb0b36b6e280dacac51ff9))
* **web:** hero headline in the lede's muted colour ([15ae73b](https://github.com/interdisciplinary-xyz/city-turfer/commit/15ae73bddd315a87af4e6029b8e58fdd6a345a3d))


### Documentation

* **docs:** record the v0.13.0 changelog preview in the session log ([1869fdb](https://github.com/interdisciplinary-xyz/city-turfer/commit/1869fdb6cdd53b8830650b4aaf19f12ad5196d13))
* **docs:** update all docs for v0.13.0 after the v0.12.0 release ([889953f](https://github.com/interdisciplinary-xyz/city-turfer/commit/889953f537ae7bd3e4643f8560a43ed0ee683b0c))

## [0.12.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.11.0...v0.12.0) (2026-10-26)


### Features

* **brand:** dark website like the app, the brand's source of truth ([f136781](https://github.com/interdisciplinary-xyz/city-turfer/commit/f1367818859e3f3b783841cafd21733c188c3eaf))
* **brand:** white CITY in the night wordmark ([35e532c](https://github.com/interdisciplinary-xyz/city-turfer/commit/35e532c98aaf34149acf40f744af82573a0add67))
* **claude:** brand surface map, audit:brand and brand:snapshot ([4945778](https://github.com/interdisciplinary-xyz/city-turfer/commit/49457781d4da17c59c95aa39d54297975f3179e2))
* **web:** homepage in the app's pieces, waitlist first ([570abf2](https://github.com/interdisciplinary-xyz/city-turfer/commit/570abf23e4e6b75171b936921975243fe86a5cc9))


### Bug Fixes

* **brand:** pin the dark site's colour pairs and correct the docs ([3c634ac](https://github.com/interdisciplinary-xyz/city-turfer/commit/3c634ac25cdcc386133f79d8c697425f7d953c47))
* **claude:** hooks judge the worktree's branch and allow only a plain release preview ([07de166](https://github.com/interdisciplinary-xyz/city-turfer/commit/07de166878f01646414e49e630fb00bc1ebb3b95))
* **tooling:** brand audit catches alpha hex, space rgb and the old name ([dc0fa36](https://github.com/interdisciplinary-xyz/city-turfer/commit/dc0fa3687a052d11842028a59242c2bdacd0f1ab))
* **tooling:** brand snapshots render with reduced motion ([46af84d](https://github.com/interdisciplinary-xyz/city-turfer/commit/46af84db43d812560ece14ac2166a5e0160c6938))
* **web:** button hover passes contrast and the page story matches the page ([fc7d09d](https://github.com/interdisciplinary-xyz/city-turfer/commit/fc7d09d5a50ec5afd067e9d99c567e3e9dbce7b9))
* **web:** centre only the sign-in title and switch line ([038f44c](https://github.com/interdisciplinary-xyz/city-turfer/commit/038f44c71ce2fe26e725e8f63857ac55ddcd0abc))
* **web:** hero headline in the default text colour ([d4e026a](https://github.com/interdisciplinary-xyz/city-turfer/commit/d4e026a315033cbc57aa80404ad9066809081e89))
* **web:** hero lede in pl mentions walking with a dog ([f8ee46c](https://github.com/interdisciplinary-xyz/city-turfer/commit/f8ee46c1cf3321e272049a388c7294ca3daf4d93))
* **web:** homepage copy in the brand voice, en and pl ([e61a42e](https://github.com/interdisciplinary-xyz/city-turfer/commit/e61a42e7a42c0baafd06e51bebb6209e1d3c3b07))
* **web:** one logo on the Swagger and Storybook dev pages ([296083b](https://github.com/interdisciplinary-xyz/city-turfer/commit/296083babe31caba1676c77f520609747240828b))
* **web:** pl meta description matches the new hero lede ([2540111](https://github.com/interdisciplinary-xyz/city-turfer/commit/2540111f453721717a0dea6a5214c859413ac736))
* **web:** reload the page when switching language ([d89fc1d](https://github.com/interdisciplinary-xyz/city-turfer/commit/d89fc1dcbe55eb32e72c18bacdf770a60416c5fb))
* **web:** show the site header in full from the start ([a3bdf80](https://github.com/interdisciplinary-xyz/city-turfer/commit/a3bdf80b11519e6a3e78ecf061997669ecde3a3d))
* **web:** wider hero phones and a flat dark background ([6648a67](https://github.com/interdisciplinary-xyz/city-turfer/commit/6648a67d9b4cd2845a0aa8d5e4d6471ff8b66f93))


### Documentation

* **docs:** start the v0.12.0 session log ([e0eb58e](https://github.com/interdisciplinary-xyz/city-turfer/commit/e0eb58ecdbac2c75ac8858f23aa9998cc13a2a66)), closes [#168](https://github.com/interdisciplinary-xyz/city-turfer/issues/168)
* **docs:** update all docs for v0.12.0 after the v0.11.0 release ([6866ff3](https://github.com/interdisciplinary-xyz/city-turfer/commit/6866ff31c809057886db845ad630ccdeecca634b)), closes [#168](https://github.com/interdisciplinary-xyz/city-turfer/issues/168) [-#172](https://github.com/interdisciplinary-xyz/-/issues/172)
* **web:** plan for scroll motion on the landing page ([6177647](https://github.com/interdisciplinary-xyz/city-turfer/commit/617764738f431399197be08258d2028cccb9a6af))

## [0.11.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.10.0...v0.11.0) (2026-10-24)


### Features

* **app:** back up a local profile from info by e-mail code ([cab011c](https://github.com/interdisciplinary-xyz/city-turfer/commit/cab011cdfb969269031ef56604906df55945a656))
* **cloud-backup:** demo history uploads from the demo profile ([b2697b8](https://github.com/interdisciplinary-xyz/city-turfer/commit/b2697b8d41486428353f1cc646973165f73eb217))
* **i18n:** polish says terytorium instead of turf ([cfb8944](https://github.com/interdisciplinary-xyz/city-turfer/commit/cfb89440bbd13fe7b30d4884ec5a985d62bebe98))
* **identity:** link a local profile to its own account by e-mail code ([e0df4f2](https://github.com/interdisciplinary-xyz/city-turfer/commit/e0df4f28a2768c96f123aa5c7ac03c5aa6e0f487))
* **shared-kernel:** number formatters in core for the app and the web ([2b361a0](https://github.com/interdisciplinary-xyz/city-turfer/commit/2b361a036f9a10b2dbc61ddca55a55b1626fad84))
* **tooling:** probe the Home City catalogue counts ([9b8777d](https://github.com/interdisciplinary-xyz/city-turfer/commit/9b8777d69a0b1756c204d22a3f7eddc8034cc347))
* **web:** activity history in the web portal ([fe1b176](https://github.com/interdisciplinary-xyz/city-turfer/commit/fe1b176705a32a26a93ab6b06b1952acad06ca36))
* **web:** app icon and wordmark in one row in the hero ([6227e71](https://github.com/interdisciplinary-xyz/city-turfer/commit/6227e71fdbe0a6292b439a0885c7aed2c0f10a86))


### Bug Fixes

* **app:** backup link and restore copy from the review ([32a059f](https://github.com/interdisciplinary-xyz/city-turfer/commit/32a059f50d36c205fdb43f24272717b36cc1df6c))
* **app:** keep the record city chip clear of the turf chip on narrow screens ([76c243b](https://github.com/interdisciplinary-xyz/city-turfer/commit/76c243bcdf8a0070ed63f2d81b0954235e9f48c2))
* **app:** never leave backup silently off after a code to a new account ([38e4823](https://github.com/interdisciplinary-xyz/city-turfer/commit/38e4823167889ec53f44143e40ed113091adabbf))
* **app:** render the stayed-off message from the outcome, one auth suppression in card state ([c29e83a](https://github.com/interdisciplinary-xyz/city-turfer/commit/c29e83a2217c0d3c31e05620a288ccf98f4c1d85))
* **app:** soften the pl turf copy, no conquest wording ([a238142](https://github.com/interdisciplinary-xyz/city-turfer/commit/a238142c95b97f6f23c7651243132b3c82191804))
* **app:** wording from the brand pass on the link-flow strings ([1046207](https://github.com/interdisciplinary-xyz/city-turfer/commit/1046207e66b24227a9846d795e25f0ffbffd3151))
* **cloud-backup:** back up the demo profile only to demo@'s linked account ([8a8761b](https://github.com/interdisciplinary-xyz/city-turfer/commit/8a8761b98c4d9134c782f669c17bec083616010a))
* **cloud-backup:** offer the code again after a revoked or expired session ([ae8fdcc](https://github.com/interdisciplinary-xyz/city-turfer/commit/ae8fdcc0dd0b3df9ac49ef0f7b516f6e8c90bfc3))
* **cloud-backup:** privacy note before the code turns backup on ([5628f22](https://github.com/interdisciplinary-xyz/city-turfer/commit/5628f22700315a02680a81de551aa31cda40541a))
* **cloud-backup:** stop a former account's withdrawal blocking a local profile ([ff208ff](https://github.com/interdisciplinary-xyz/city-turfer/commit/ff208ffac75ef1d9d20e945e0661ddc854a285c1))
* **cloud-backup:** the demo profile uploads only its Gdańsk plan ([9681369](https://github.com/interdisciplinary-xyz/city-turfer/commit/968136950f6f1e8fc3c517dd1d03f0805cca889e))
* **cloud-backup:** upload only the planned Gdańsk history from the demo profile ([4b7a11c](https://github.com/interdisciplinary-xyz/city-turfer/commit/4b7a11ca15989dbf2cf8a8df581a6f2e354a1a81))
* **identity:** open the code field when a code went out recently ([0f59f34](https://github.com/interdisciplinary-xyz/city-turfer/commit/0f59f34a6baa8b1b8fc6aedbfe400f455c87de9e))
* **web:** a deleted or unknown activity wins over its cached copy ([ca84a8c](https://github.com/interdisciplinary-xyz/city-turfer/commit/ca84a8cb3bc02c70b43a601f0439732967f4731d))
* **web:** decide what the history shows on this visit's consents ([44a19f4](https://github.com/interdisciplinary-xyz/city-turfer/commit/44a19f4fab50b1cfc13e8ee5686ea591b1a9a3b1))
* **web:** draw routes that cross the antimeridian as they are ([18efd60](https://github.com/interdisciplinary-xyz/city-turfer/commit/18efd60ea00f800e193c258e812ed302a2bfcf6a))
* **web:** hide the cached history once backup is off ([1661df2](https://github.com/interdisciplinary-xyz/city-turfer/commit/1661df2ca5f11ab78c326dfcde4f2d36d02667b2))
* **web:** keep the full route through a failed detail refresh ([e8bdcab](https://github.com/interdisciplinary-xyz/city-turfer/commit/e8bdcab70c3e5fb3f47261c6b4f25289da37aa92))
* **web:** key the cached track by its trackHash ([e8565d9](https://github.com/interdisciplinary-xyz/city-turfer/commit/e8565d9044c131b0cb876a8b97ad0c982ed4cd25))
* **web:** one proportional size for the hero lockup, no rotation or offset shadow on the mark ([ab65f02](https://github.com/interdisciplinary-xyz/city-turfer/commit/ab65f025d7a0eae95fd17a239fdc0f548ccad4c1))
* **web:** portal dates on english pages in en-GB style, 24-hour ([46c2a88](https://github.com/interdisciplinary-xyz/city-turfer/commit/46c2a880ead305e68c902736962b822fb014e56d))
* **web:** portal history copy from the brand review ([b02c0cb](https://github.com/interdisciplinary-xyz/city-turfer/commit/b02c0cb829dd5b4bdc1efd162bd2c1ca4e2e856f))
* **web:** say when the activity totals fail to load ([ad21c85](https://github.com/interdisciplinary-xyz/city-turfer/commit/ad21c852666df7199a25f47c52e211d2aff03f3d))


### Refactoring

* **cloud-backup:** decide after a code in an application use case ([7ed1dfa](https://github.com/interdisciplinary-xyz/city-turfer/commit/7ed1dfa90a0da4ead236ee446027d6f4a413f512))


### Documentation

* check the readme and docs/ against the code after v0.10.0 ([fd7dc74](https://github.com/interdisciplinary-xyz/city-turfer/commit/fd7dc7406390805a207f85afc563e2aba7cb8919))
* **claude:** api-design names the demo profile's upload exception ([186824a](https://github.com/interdisciplinary-xyz/city-turfer/commit/186824a7e2c0b93fda03f6cf5e53c9b4c196d7b6))
* **claude:** pl glossary for turf gained and the turf map title ([579839b](https://github.com/interdisciplinary-xyz/city-turfer/commit/579839bde8748c0d27a5280a32b4a34d1412ad82))
* **claude:** skills match v0.11.0, forced gate for qa-engineer ([2a6fb1a](https://github.com/interdisciplinary-xyz/city-turfer/commit/2a6fb1a8df739bef88a11e7d4c0f1507c8e5574b))
* **decisions:** cloud backup for the local profiles ([6d73c4e](https://github.com/interdisciplinary-xyz/city-turfer/commit/6d73c4edaeed290d84f9c621a730debb9ba4d168))
* **decisions:** local profile backup review outcomes, LP3 supersedes D8's demo rule ([fd82482](https://github.com/interdisciplinary-xyz/city-turfer/commit/fd824820665a7cffb07be885c849ce8549d40101))
* demo uploads only its Gdansk history, portal history built, F1-F4 slip ([ccfa5d3](https://github.com/interdisciplinary-xyz/city-turfer/commit/ccfa5d3ec03aca9c5d707da22f07d75741a2603e))
* **docs:** record that the demo profile uploads only its plan (LP3) ([7d3801c](https://github.com/interdisciplinary-xyz/city-turfer/commit/7d3801cc8c86598fdabf2b39c9ba51a8a6210af4))
* **e2e:** flow 17 (cp-14) not run on the simulator yet ([1361e4f](https://github.com/interdisciplinary-xyz/city-turfer/commit/1361e4fa9a4b0201e6793945ba530e0a31d5a460))
* **e2e:** record the local profile backup simulator run ([b7871b2](https://github.com/interdisciplinary-xyz/city-turfer/commit/b7871b2ef25e21f1f72b40c16a50b3e9990baf1a))
* **plans:** web portal activity history plan ([6cd749e](https://github.com/interdisciplinary-xyz/city-turfer/commit/6cd749efcb0980a695a7ae3cb39cf917c6e080ee))
* **plans:** web portal history executed, open founder choices ([e0b59a4](https://github.com/interdisciplinary-xyz/city-turfer/commit/e0b59a403887ed1983a884fffe16dd1a817c12a7)), closes [#162](https://github.com/interdisciplinary-xyz/city-turfer/issues/162)
* **process:** v0.11.0 OTA options, forced release gate, newest session log ([f6793f1](https://github.com/interdisciplinary-xyz/city-turfer/commit/f6793f124a331616713752bce9e82e836f2edee3))
* **sessions:** v0.11.0 session log ([c6ff1e6](https://github.com/interdisciplinary-xyz/city-turfer/commit/c6ff1e6c8795c31d24aff6e8c4ae76df85809571)), closes [#161](https://github.com/interdisciplinary-xyz/city-turfer/issues/161) [-#165](https://github.com/interdisciplinary-xyz/-/issues/165)


### Tests

* **app:** match the reworded linkedElsewhere copy ([2e390e8](https://github.com/interdisciplinary-xyz/city-turfer/commit/2e390e86da981240254f8014bedf2d3cfb744e87))
* **cloud-backup:** make the local profile chain test able to fail ([54c957f](https://github.com/interdisciplinary-xyz/city-turfer/commit/54c957fa602d5eea8e2792aa59a9931eb0413d31))
* **cloud-backup:** pin not-available and lost credentials between uploads ([9616769](https://github.com/interdisciplinary-xyz/city-turfer/commit/9616769f40c2813b1c5298d36dc988c2bb3e0220))
* **e2e:** flow 17 waits on known test ids, not a regex ([8e45391](https://github.com/interdisciplinary-xyz/city-turfer/commit/8e45391ae38dbba1e3254745d2855c8fa4040fa0))
* **e2e:** local profile backup in the sync chain and maestro ([bc08bea](https://github.com/interdisciplinary-xyz/city-turfer/commit/bc08beaab0cedd51d1e74c6bc0844fda4613db05))
* **e2e:** local profile backup survives a rate limit or a send error ([5815066](https://github.com/interdisciplinary-xyz/city-turfer/commit/5815066e2a1ab4cea742a65f2b851eda925aee1b))
* **e2e:** say the chain's fixed code also serves the local mock accounts ([6f205e2](https://github.com/interdisciplinary-xyz/city-turfer/commit/6f205e226295588c9931f91df7b4ae17cccbd4a2))
* **identity:** demo then admin on one phone share no session ([b3301d2](https://github.com/interdisciplinary-xyz/city-turfer/commit/b3301d2286a8565202e00f518c7f3661a1dcc543))
* **web:** e2e for the sign-in round trip, keyboard reach and a withdrawn backup ([20f3b6f](https://github.com/interdisciplinary-xyz/city-turfer/commit/20f3b6fab23a87f08fd74812d8cf494ca9a5bf98))
* **web:** pin the paths and queries of the history reads ([4f40f20](https://github.com/interdisciplinary-xyz/city-turfer/commit/4f40f20f4bf002b44710a734058c3f2ec135e0e6))
* **web:** stories for the activity page's loading, not-found and deleted states ([5438886](https://github.com/interdisciplinary-xyz/city-turfer/commit/5438886b8f05c57e36d766649b65d824277d4da7))

## [0.10.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.9.0...v0.10.0) (2026-10-23)


### Features

* **achievements:** twenty achievements in five groups ([7facea1](https://github.com/interdisciplinary-xyz/city-turfer/commit/7facea1adc0e5635d7a3f0937e9e284dd0294a4c))
* **admin:** brand the Payload admin UI ([670a1e8](https://github.com/interdisciplinary-xyz/city-turfer/commit/670a1e884aef767865cc8cbcdc2d02716e007e15))
* **admin:** scaffold the staff admin portal on Payload CMS 3 ([ad6c58d](https://github.com/interdisciplinary-xyz/city-turfer/commit/ad6c58d6db530770abab03b99837cbe295bcc466))
* **admin:** street plate typefaces in the admin theme ([d6a1371](https://github.com/interdisciplinary-xyz/city-turfer/commit/d6a1371139125c089ab9bc526a116aa262e038de)), closes [#140](https://github.com/interdisciplinary-xyz/city-turfer/issues/140)
* **api:** light code blocks in Swagger UI (idea theme) ([dd1d8c1](https://github.com/interdisciplinary-xyz/city-turfer/commit/dd1d8c146701edca0f20dc3df9ce38fee9ea909d))
* **api:** mock accounts on the local dev server ([a9e831e](https://github.com/interdisciplinary-xyz/city-turfer/commit/a9e831e60e5d3dd4b419fe42075eb2e6a0ad14a9))
* **api:** server turf projection filled in the upload transaction ([a561b95](https://github.com/interdisciplinary-xyz/city-turfer/commit/a561b95256937f15294dad15cab0328be585e914))
* **api:** turf routes, activity totals and the turf backfill (contract 0.6.0) ([2ae72b6](https://github.com/interdisciplinary-xyz/city-turfer/commit/2ae72b6b237fc7cf4a68b878532e1082df21fcc6))
* **app:** activity types and turf tiers in the common catalogue ([cbdfffa](https://github.com/interdisciplinary-xyz/city-turfer/commit/cbdfffa1386c059eafd3f1788a9387ca9d6faab6))
* **app:** bundle and use the street plate typefaces ([10e85c0](https://github.com/interdisciplinary-xyz/city-turfer/commit/10e85c0ec8546638ac14a3258c1b23a9bec02eec))
* **app:** every screen in English and Polish ([a7f7667](https://github.com/interdisciplinary-xyz/city-turfer/commit/a7f766783a19eb2193429649ef20ee55f13bf770))
* **app:** i18n foundation, Language setting and Polish number formats ([926bb6c](https://github.com/interdisciplinary-xyz/city-turfer/commit/926bb6c54b756192000354f56be35edce9457133))
* **brand:** bold wordmark and an italic tagline face ([bfad381](https://github.com/interdisciplinary-xyz/city-turfer/commit/bfad381ba0783f0f8969de54a6cce425bc8e4a28))
* **brand:** light palette for the website with AA contrast tokens ([f62cddf](https://github.com/interdisciplinary-xyz/city-turfer/commit/f62cddf95eeb0eec59db9e4c4a120b9718675be9)), closes [#5A6375](https://github.com/interdisciplinary-xyz/city-turfer/issues/5A6375) [#C92A33](https://github.com/interdisciplinary-xyz/city-turfer/issues/C92A33)
* **brand:** redraw the wordmark in big shoulders display ([a7eb1a8](https://github.com/interdisciplinary-xyz/city-turfer/commit/a7eb1a8bcd582190d14079a8193d098f9b32dfb6))
* **brand:** street plate typefaces (big shoulders display + barlow) ([8ae447c](https://github.com/interdisciplinary-xyz/city-turfer/commit/8ae447ce00f3d5f71a6fb44e5977189c49983280))
* **claude:** add qa-engineer agent for release qa and acceptance testing ([ee1aca9](https://github.com/interdisciplinary-xyz/city-turfer/commit/ee1aca93cbf4affe7cbd17f2186da7ef2fcf0f31))
* **core:** default activity names and city search take words from the caller ([50cfe32](https://github.com/interdisciplinary-xyz/city-turfer/commit/50cfe326e946e46ffbab07adc913028ca47baac0))
* **identity:** account settings API (contract 0.5.0) ([f852f9c](https://github.com/interdisciplinary-xyz/city-turfer/commit/f852f9cd1e751735c1f994fa8ca90ab75e15458c))
* **identity:** account settings plan, decision record and shared field rules ([d66da47](https://github.com/interdisciplinary-xyz/city-turfer/commit/d66da47d2b352cecdd64d8a07795338309f3c651))
* **identity:** account tab on the phone ([8099b5e](https://github.com/interdisciplinary-xyz/city-turfer/commit/8099b5e753cba82a3dbdf91df5ad1a0dd283571c))
* **identity:** browser sessions by cookie and signed-in devices (contract 0.5.0) ([7fdeaca](https://github.com/interdisciplinary-xyz/city-turfer/commit/7fdeacacdc51723aa4223970372e77dd784e5c68))
* **storybook:** render Storybook in the light site scheme ([c0b066b](https://github.com/interdisciplinary-xyz/city-turfer/commit/c0b066bfefcf984604e51e4858fd6a9effb01765))
* **territory:** export strength, tier and visitsOf for web clients ([ed0d4df](https://github.com/interdisciplinary-xyz/city-turfer/commit/ed0d4df34a9215d97232d45cecb3245f2fff5107))
* **territory:** turf API for the server and a phone-server parity golden ([4ddbe55](https://github.com/interdisciplinary-xyz/city-turfer/commit/4ddbe5586b54de08c050a0f017181e9f542b37dd))
* **ui:** take the pink-button label and badge tint from the palette ([0874b29](https://github.com/interdisciplinary-xyz/city-turfer/commit/0874b29bca5bec9e9f99eed53ffed15d44b8622e))
* **web:** light Swagger skin from cssVariables(SITE_SCHEME) ([22baf4c](https://github.com/interdisciplinary-xyz/city-turfer/commit/22baf4c331cde68a65879a804e6e8e337b9b44bb))
* **web:** one dev toolbar on the site, Storybook and Swagger ([434ee11](https://github.com/interdisciplinary-xyz/city-turfer/commit/434ee11c4a4bfd2830a93084249bf22e333351bd))
* **web:** one page width everywhere, like the header ([f0a5f2a](https://github.com/interdisciplinary-xyz/city-turfer/commit/f0a5f2add118d34f27a782d1500e868e8c130e12))
* **web:** one site header on /en, /branding, Storybook and Swagger ([5b980e3](https://github.com/interdisciplinary-xyz/city-turfer/commit/5b980e3e91903ec8670f946ce2677e4dd45b985d))
* **web:** set the site and swagger in the street plate typefaces ([562f6be](https://github.com/interdisciplinary-xyz/city-turfer/commit/562f6bee9300932952498f687033de26c77b3193))
* **web:** sign in and create account from the site header ([13149b3](https://github.com/interdisciplinary-xyz/city-turfer/commit/13149b3220f25a64ac2030fceffee69fb38c2ad2))
* **web:** signed-in portal Slice 0 under /account ([1ce1132](https://github.com/interdisciplinary-xyz/city-turfer/commit/1ce1132e32312cd538e4f7bb6f9d327d0c046020))
* **web:** switch the landing page and /branding to the light site theme ([3cb6081](https://github.com/interdisciplinary-xyz/city-turfer/commit/3cb6081def45a44d004cd38c4f06f2833d8e27d9))


### Bug Fixes

* **admin:** address the team review of the scaffold ([e8eaabe](https://github.com/interdisciplinary-xyz/city-turfer/commit/e8eaabe1d61962de74b4d95436e0077be9bbf896))
* **api:** a re-sent account code keeps its first expiry ([673562f](https://github.com/interdisciplinary-xyz/city-turfer/commit/673562fd558aee28c177841699792e41445f4184))
* **api:** no browser sessions on Vercel without the edge secret ([0241c0a](https://github.com/interdisciplinary-xyz/city-turfer/commit/0241c0a547ce4af05b926ee8e78b7bb66b8f02d8))
* **api:** turf backfill ends, turf:rebuild repairs, erased users stay gone ([502fa19](https://github.com/interdisciplinary-xyz/city-turfer/commit/502fa196c2783f4f14d89416ef02028c3dd907db))
* **api:** turf backfill passes over a claim that saves nothing ([b49ea15](https://github.com/interdisciplinary-xyz/city-turfer/commit/b49ea157eff7eba76790e2c4f44cb3b7ef1f69e7))
* **api:** turf review fixes on [#149](https://github.com/interdisciplinary-xyz/city-turfer/issues/149) (rollback replaces, paging, 304, busy) ([5f21f13](https://github.com/interdisciplinary-xyz/city-turfer/commit/5f21f13712c2da50206af83e772881ad61b17934))
* **app:** the language setting reads on a locked phone and never holds the launch ([7b4aaf4](https://github.com/interdisciplinary-xyz/city-turfer/commit/7b4aaf4c47277cebdd6cb13bda092e1e9149b45b))
* **identity:** __Host- session cookie and exact session tests ([7a0de42](https://github.com/interdisciplinary-xyz/city-turfer/commit/7a0de4239ecb1ab7a6281f776151b5919f0d6ed6))
* **identity:** account API review fixes ([c24216e](https://github.com/interdisciplinary-xyz/city-turfer/commit/c24216e5679686f1a6ec56b56323a24c6ea5814b))
* **identity:** account API security review fixes ([7d30f77](https://github.com/interdisciplinary-xyz/city-turfer/commit/7d30f7727f45e3f0209525c09a5272199f7d9bc6))
* **identity:** account tab and account mail copy ([ef72bf5](https://github.com/interdisciplinary-xyz/city-turfer/commit/ef72bf5573b955db63cacd72ae855ff4185384c4))
* **identity:** account tab review fixes ([fe7723e](https://github.com/interdisciplinary-xyz/city-turfer/commit/fe7723ea8e7e52e99d16061d8f194df7b932af81))
* **identity:** account tab review fixes (state, deep links, a11y) ([fb5b430](https://github.com/interdisciplinary-xyz/city-turfer/commit/fb5b4308612211ee7a9c2fab77b9d11ffaffccfe))
* **identity:** trust the visitor IP only behind the website's edge secret ([d693369](https://github.com/interdisciplinary-xyz/city-turfer/commit/d69336980a7f2a6944128612b6343287b5bd5ad7))
* **recording:** the stop button centres its text when it wraps ([a63eba9](https://github.com/interdisciplinary-xyz/city-turfer/commit/a63eba997f7ab869e045a3c4f7a9cc23f8cea589))
* **territory:** load h3-js as ESM without a bare require ([657a237](https://github.com/interdisciplinary-xyz/city-turfer/commit/657a2375ea3cceca6dd4f43ae3f364e0bf24a55c))
* **web:** list script URLs and out/_next files when the export check fails ([cfd16dc](https://github.com/interdisciplinary-xyz/city-turfer/commit/cfd16dc4921412ddd7777e6c6d47fb8b20e7765a))
* **web:** portal header loads the switcher styles; headers match /account only ([bed63be](https://github.com/interdisciplinary-xyz/city-turfer/commit/bed63bee17c2ea36bed2f647526466157cbd8045))
* **web:** portal review fixes for the gate, sign-in limits, delete and export ([9fc5ae0](https://github.com/interdisciplinary-xyz/city-turfer/commit/9fc5ae0b606dc0b1501cd43c84421277619b7396))
* **web:** read export chunks from .next when the Vercel build moved them ([95ede6a](https://github.com/interdisciplinary-xyz/city-turfer/commit/95ede6afb6188a98690e3a20b781f8dce4162189))
* **web:** say what the export check read when its positive control fails ([fbd034e](https://github.com/interdisciplinary-xyz/city-turfer/commit/fbd034e375bcebde0d1d0bee7fe1bc9794e6f7ad))
* **web:** the app path in the Polish backup privacy note matches the Polish app ([b1d02f5](https://github.com/interdisciplinary-xyz/city-turfer/commit/b1d02f5eaea38676e5e58a54e96578ae5c886c3b))
* **web:** the export check reads Vercel's immutable chunk paths ([7e1a49f](https://github.com/interdisciplinary-xyz/city-turfer/commit/7e1a49f09ef9a817d7d7e325c91e5f79ede231a3))


### Refactoring

* **api:** grid always present; one list of state-changing methods ([86c0b4c](https://github.com/interdisciplinary-xyz/city-turfer/commit/86c0b4c16dbd91437d615a86fabed9eeb1e0b672))
* **app:** the Gdańsk demo history lives in @cityturfer/core/demo ([eb2fbc7](https://github.com/interdisciplinary-xyz/city-turfer/commit/eb2fbc71897edc0e653058b128aab8b0c4c13618))
* **identity:** one list of account field error codes, in core ([c8817e0](https://github.com/interdisciplinary-xyz/city-turfer/commit/c8817e0c03b7948bb2ad13198b916ff7fc886b2f))


### Documentation

* **brand:** record the light-theme decision ([d23112f](https://github.com/interdisciplinary-xyz/city-turfer/commit/d23112f4f5db56093adfb7132d9da64a867d233c))
* **brand:** record the street plate type decision ([d9635b1](https://github.com/interdisciplinary-xyz/city-turfer/commit/d9635b165dba1715d2f1e640b1bd233df76c9b5e))
* **decisions:** data flow between phone, web and admin ([8bf7a7d](https://github.com/interdisciplinary-xyz/city-turfer/commit/8bf7a7d14f2e9fa039881724481ff03f49e823df))
* **decisions:** mobile app in English and Polish (plan and decisions) ([06683df](https://github.com/interdisciplinary-xyz/city-turfer/commit/06683df7ce9c15b3a0a79f096a25af1f60e84efd))
* **decisions:** mobile languages executed, open copy choices for the founder ([f2bc324](https://github.com/interdisciplinary-xyz/city-turfer/commit/f2bc324b814c316404b03ebdfee418e32d2bbd47))
* **docs:** point the dark-website lines to the light-theme decision ([0a89fa2](https://github.com/interdisciplinary-xyz/city-turfer/commit/0a89fa21603dc7596e241c439a6613d161495230))
* probe counts for the account settings docs and flow ([51e918b](https://github.com/interdisciplinary-xyz/city-turfer/commit/51e918b15d5e3755d04a73f97ad562d772357c19))
* **release:** name PR [#153](https://github.com/interdisciplinary-xyz/city-turfer/issues/153) in the v0.10.0 session log ([7a7d05e](https://github.com/interdisciplinary-xyz/city-turfer/commit/7a7d05e6bec38ab99cf1567a160c20b1f36daaae))
* **release:** start the v0.10.0 session log and close v0.9.0 ([92fa1c3](https://github.com/interdisciplinary-xyz/city-turfer/commit/92fa1c380de082684ec3a2ad1829fa48264010fb)), closes [#124](https://github.com/interdisciplinary-xyz/city-turfer/issues/124) [#130](https://github.com/interdisciplinary-xyz/city-turfer/issues/130)
* **release:** v0.10.0 session log through server turf ([1ff3824](https://github.com/interdisciplinary-xyz/city-turfer/commit/1ff3824c7521642ba25c43fccc3fa9d247302a34)), closes [#144](https://github.com/interdisciplinary-xyz/city-turfer/issues/144) [#148](https://github.com/interdisciplinary-xyz/city-turfer/issues/148) [-#152](https://github.com/interdisciplinary-xyz/-/issues/152) [#140](https://github.com/interdisciplinary-xyz/city-turfer/issues/140)
* **release:** v0.10.0 session log up to [#145](https://github.com/interdisciplinary-xyz/city-turfer/issues/145) ([208f3ca](https://github.com/interdisciplinary-xyz/city-turfer/commit/208f3ca7b36c343d72e6218068a222ec4a756a01))
* **release:** web portal Slice 0 in the v0.10.0 session log ([e61084d](https://github.com/interdisciplinary-xyz/city-turfer/commit/e61084d9a0320b8e56923f23585eac0519b33a1f)), closes [#139](https://github.com/interdisciplinary-xyz/city-turfer/issues/139) [#141](https://github.com/interdisciplinary-xyz/city-turfer/issues/141) [#146](https://github.com/interdisciplinary-xyz/city-turfer/issues/146) [#147](https://github.com/interdisciplinary-xyz/city-turfer/issues/147)
* sync chain plan after account settings merged ([b0dea19](https://github.com/interdisciplinary-xyz/city-turfer/commit/b0dea19e01ff8f6674f32e6d78243b77fcf9b2de)), closes [#142](https://github.com/interdisciplinary-xyz/city-turfer/issues/142)
* sync chain plan matches the portals as built ([1827f00](https://github.com/interdisciplinary-xyz/city-turfer/commit/1827f00b526fc89118e4cdb57f73fada9fd7222e)), closes [#141](https://github.com/interdisciplinary-xyz/city-turfer/issues/141) [#142](https://github.com/interdisciplinary-xyz/city-turfer/issues/142)
* sync chain testing plan ([b378768](https://github.com/interdisciplinary-xyz/city-turfer/commit/b378768b71d1ab5b8206347ea4bf600fccb4f36e))
* **tooling:** note the light website theme in CLAUDE.md ([4450429](https://github.com/interdisciplinary-xyz/city-turfer/commit/4450429ff071b776c3d23dad89fc25c24847a6fd))
* **tooling:** public pages are cookie-free, the portal uses one cookie ([7cb1ff8](https://github.com/interdisciplinary-xyz/city-turfer/commit/7cb1ff85eab71333d9377458e63885a05fe73d0e))
* **tooling:** skills and agents describe the server turf projection ([27d5e71](https://github.com/interdisciplinary-xyz/city-turfer/commit/27d5e71a17ff5c2b32938fed8e5c2db85fe99253))


### Tests

* **admin:** give the Payload suite the API's CI timeouts ([5040a7c](https://github.com/interdisciplinary-xyz/city-turfer/commit/5040a7cd37597975083e752b957aebc35ed00ea6))
* **app:** give the restore suite room on a busy CI runner ([7180f60](https://github.com/interdisciplinary-xyz/city-turfer/commit/7180f6059c53fe926557f34da47b0452cea56446)), closes [#139](https://github.com/interdisciplinary-xyz/city-turfer/issues/139)
* **e2e:** account settings flow ([5751dbd](https://github.com/interdisciplinary-xyz/city-turfer/commit/5751dbdbd02cda3c2d731e86c9d1d163bfaa078b))
* **e2e:** chain failures can no longer pass as pending ([ef9c3c3](https://github.com/interdisciplinary-xyz/city-turfer/commit/ef9c3c382f875e1b91111aed5dbb93655ddf8482))
* **e2e:** chain scenarios wait for background backup runs ([251f202](https://github.com/interdisciplinary-xyz/city-turfer/commit/251f202d0718dfd4dfa75a3231585726b8ca3992))
* **e2e:** chain web observer uses the __Host- session cookie ([87f898c](https://github.com/interdisciplinary-xyz/city-turfer/commit/87f898ccbd9d20f3d18be7e65a64e9a242ed4aa5)), closes [#141](https://github.com/interdisciplinary-xyz/city-turfer/issues/141)
* **e2e:** language flow switches to Polish, persists and back to System ([5246ba4](https://github.com/interdisciplinary-xyz/city-turfer/commit/5246ba47e1e60f62e0f0263c8ef2bb122ca20db4))
* **e2e:** sync chain checks turf, totals and the web portal's data ([0608495](https://github.com/interdisciplinary-xyz/city-turfer/commit/0608495916ce0cf0c6a396c63ea784233c486116)), closes [#149](https://github.com/interdisciplinary-xyz/city-turfer/issues/149)
* **e2e:** sync chain phase 0, phone to server ([b552113](https://github.com/interdisciplinary-xyz/city-turfer/commit/b5521135bbcb31ada3df13f6d84e8ec9ec835b4c))
* **e2e:** sync chain scenarios for the web portal and account settings ([42ce95d](https://github.com/interdisciplinary-xyz/city-turfer/commit/42ce95daacf766bc69383ba558aa4d05ac919cd9)), closes [#141](https://github.com/interdisciplinary-xyz/city-turfer/issues/141) [#142](https://github.com/interdisciplinary-xyz/city-turfer/issues/142)
* **e2e:** wait for loaded rows and drop obsolete code waits ([91d38c8](https://github.com/interdisciplinary-xyz/city-turfer/commit/91d38c8b1fa9f387c2398a173e64e23a69a2cc19))
* **territory:** keep a ride in the parity golden ([c0098d7](https://github.com/interdisciplinary-xyz/city-turfer/commit/c0098d7ee9dd8244d19cd386b767822d5d8a1271))
* **web:** make the export check and dependency rules unable to pass silently ([2db44a8](https://github.com/interdisciplinary-xyz/city-turfer/commit/2db44a890c22a560a73b1024ea71a62a0bfa3e6d))
* **web:** portal E2E with Playwright, a testable leave, brand tokens in CSS ([047c555](https://github.com/interdisciplinary-xyz/city-turfer/commit/047c55514ec5f74ae6b254be2bae302da57ce923))

## [0.9.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.8.0...v0.9.0) (2026-10-22)


### Features

* **activity-log:** rename an activity from its detail screen ([c6f63dd](https://github.com/interdisciplinary-xyz/city-turfer/commit/c6f63dd3aa86f3732a9d83f08a51ed6e10decbaa))
* **api:** add user:find and user:delete support scripts ([6dc574a](https://github.com/interdisciplinary-xyz/city-turfer/commit/6dc574a59cbb8e32428e12ad39924e12b3527338))
* **api:** data export as an e-mailed one-time zip link ([5f245a4](https://github.com/interdisciplinary-xyz/city-turfer/commit/5f245a429c4a01239b034fd3ad80bb9040b5c0af))
* **api:** delete my account (DELETE /v1/me) ([d736095](https://github.com/interdisciplinary-xyz/city-turfer/commit/d7360950c558bc5db6b45e06660fc279426bbf3b))
* **api:** production boot guard, sanitised error log and daily retention cron ([83b20eb](https://github.com/interdisciplinary-xyz/city-turfer/commit/83b20ebfa3839327279852ce3f31c4914aa38c0b))
* **api:** rename activities with last write wins on renamedAt ([8e60ea9](https://github.com/interdisciplinary-xyz/city-turfer/commit/8e60ea9b2f91dcde5412900ccaa5af17cf6833c5))
* **api:** restore-ready feed and hardening (contract 0.4.0) ([342c6f5](https://github.com/interdisciplinary-xyz/city-turfer/commit/342c6f5b77a5faba1a2950796425ead18b901d1e))
* **api:** sign in with an e-mailed code (Better Auth) ([e4f82f8](https://github.com/interdisciplinary-xyz/city-turfer/commit/e4f82f8874f394182c6d92c441ebe5cc49704bb4))
* **api:** withdrawing a consent erases the server copy ([f892307](https://github.com/interdisciplinary-xyz/city-turfer/commit/f89230724de3227194dc1c43205bc5f84940400f))
* **app:** dark brand theme everywhere and Turf Map colours on the Record map ([78b37b0](https://github.com/interdisciplinary-xyz/city-turfer/commit/78b37b05e2eb40890fdbb5e8d71bb53f95e7a61a))
* **app:** email-code sign-in, restore prompt, account actions ([56e62fa](https://github.com/interdisciplinary-xyz/city-turfer/commit/56e62faf3376abb8688ab0b7d7e11b8716a0c402))
* **claude:** read-only Bash and edit-allowlist guards for agents ([2245fa7](https://github.com/interdisciplinary-xyz/city-turfer/commit/2245fa78e1d658bc8b4213de7ccc38a743ec9811))
* **cloud-backup:** restore from the backup onto a new phone ([877e9df](https://github.com/interdisciplinary-xyz/city-turfer/commit/877e9df5f431175b3ed87a0ae65b9a73d52f6ba2))
* **core:** rename event, restore import, chosenAt and kept time zones ([956a711](https://github.com/interdisciplinary-xyz/city-turfer/commit/956a71181db0d7b773961e62404dabada9c344d0))
* **identity:** demo account with Gdańsk history for screenshots ([7d010d3](https://github.com/interdisciplinary-xyz/city-turfer/commit/7d010d37436679a712dd42b02ddc47b2d0ba65c8))
* **identity:** sign in with an email code, account profiles, delete and export ([4424820](https://github.com/interdisciplinary-xyz/city-turfer/commit/44248207054224828e9f3d0bf8c10b7b0e5586b0))
* **tooling:** audit:harness checks agent tools, read-only guards and reports ([1fceb65](https://github.com/interdisciplinary-xyz/city-turfer/commit/1fceb6508d468b64f48708f08880da0187c72426))
* **web:** brand look for the Swagger API docs ([b2d6096](https://github.com/interdisciplinary-xyz/city-turfer/commit/b2d609623661770ca568ed3457f2e6a98744999a))
* **web:** dev pages answer only this machine ([39ce45f](https://github.com/interdisciplinary-xyz/city-turfer/commit/39ce45fa89aadb0d0ee157718101970d9955c9cc))
* **web:** dev toolbar links to Swagger and Storybook, no language switcher or API row ([0dc9df8](https://github.com/interdisciplinary-xyz/city-turfer/commit/0dc9df8cb4d8b7cee622fdd249bbe21f27440b38))
* **web:** dev toolbar on /branding and /storybook ([a412d04](https://github.com/interdisciplinary-xyz/city-turfer/commit/a412d041c10b50bdc42d1107a3808e73f4168013))
* **web:** ideal customer profile, fact checks and section nav on /branding ([305b787](https://github.com/interdisciplinary-xyz/city-turfer/commit/305b787b1a1734e479ca71c0081ef523932cdf2d))
* **web:** keep /branding out of the production export ([d0d160c](https://github.com/interdisciplinary-xyz/city-turfer/commit/d0d160c45c437af109ae39cc15f0ef6966d836b5))
* **web:** sticky app header, page loader and smooth scroll to the waitlist ([e8d190d](https://github.com/interdisciplinary-xyz/city-turfer/commit/e8d190dca0e2eaba37b82bd536c48621692e8539))
* **web:** swagger opens on Platform, guide moves to the end ([20b9893](https://github.com/interdisciplinary-xyz/city-turfer/commit/20b9893efe4eca104b964251e2c0ff642b9fab00))
* **web:** table of contents on the Swagger API docs ([9cb7fb7](https://github.com/interdisciplinary-xyz/city-turfer/commit/9cb7fb7651b09f58492346272210628e4ec754df))


### Bug Fixes

* **account:** ask to sign in again when the account token is missing ([73d7d54](https://github.com/interdisciplinary-xyz/city-turfer/commit/73d7d5466425c53dfe505a48aa1f276293ba6448))
* **activity-log:** only call a restored Activity invalid on a DomainError ([b450de6](https://github.com/interdisciplinary-xyz/city-turfer/commit/b450de6f2d3a7315290bb9083c138d5dd9c30f13))
* **activity-log:** retry the time-zone repair while the zone is unknown ([511f62b](https://github.com/interdisciplinary-xyz/city-turfer/commit/511f62b4a4165f97b996a6b26ce51bc414e54d20))
* **api:** accept only signed session tokens so a secret rotation revokes them ([2174c06](https://github.com/interdisciplinary-xyz/city-turfer/commit/2174c06c049ff0ff767f45a93de84498fc01d832))
* **api:** bucket IPv6 by /64 and count only failed sign-ins per IP ([833af05](https://github.com/interdisciplinary-xyz/city-turfer/commit/833af05018936ee69f51c1016d083d9af98ef28d))
* **api:** build summaries with the time zone and rename time core keeps ([3641c29](https://github.com/interdisciplinary-xyz/city-turfer/commit/3641c29c77dc23d54b43fed45fb7855eb2e66a20))
* **api:** cap sign-in codes and failed sign-ins per address per day ([67c905c](https://github.com/interdisciplinary-xyz/city-turfer/commit/67c905cce80e1b5f6c7c7b050550422a94fde6fc))
* **api:** fixed sign-in code only for the reserved test domain ([ff3e2c3](https://github.com/interdisciplinary-xyz/city-turfer/commit/ff3e2c3059938ce542bc1d6e638298b3ce2ad7a3))
* **api:** keep a withdrawn export withdrawn when its build finishes late ([fa34607](https://github.com/interdisciplinary-xyz/city-turfer/commit/fa34607bf99cd36273d7cec9fb79f3ccdb34c460))
* **api:** lock before consent, stale export leases, export size guard, keep tombstones ([3531b83](https://github.com/interdisciplinary-xyz/city-turfer/commit/3531b83062a780997fd0719b01171a922fce106c))
* **api:** refuse renamedAt from the future; test feed paging cuts ([2b7bcfe](https://github.com/interdisciplinary-xyz/city-turfer/commit/2b7bcfe27768bce5daa3a73f29ef4a0556e39f5d))
* **api:** stop code requests from voiding a user's pending code ([dac6cac](https://github.com/interdisciplinary-xyz/city-turfer/commit/dac6cac5712fd64e2163d642efd01dbd09494e1c))
* **api:** withdrawal erases exports; sturdier export delivery ([91720b3](https://github.com/interdisciplinary-xyz/city-turfer/commit/91720b35403b282967488a1bfc610b53d8a3fdf4))
* **app:** clearer delete-account and sign-in edge cases ([b559346](https://github.com/interdisciplinary-xyz/city-turfer/commit/b559346c180a60691c3433e58b09b2b532ab6381))
* **app:** make the dark theme stick on iOS and Android ([9b1e355](https://github.com/interdisciplinary-xyz/city-turfer/commit/9b1e355dc3c49c02b3a1bb7130ff5e5a07b64d54))
* **app:** point at the production api and drop the mock-auth crash guard ([0059aca](https://github.com/interdisciplinary-xyz/city-turfer/commit/0059acab003edf531ba3c78b1d0a8a53b46bc385))
* **app:** review nits for api url, rename dialog and cron bearer ([470be1f](https://github.com/interdisciplinary-xyz/city-turfer/commit/470be1fce479aaaf4376643a03b73013475e8f90))
* **claude:** close guard-hook gaps and false positives ([4ce0b34](https://github.com/interdisciplinary-xyz/city-turfer/commit/4ce0b347ba4207879714eadf3a6c6d31b527ad7a))
* **cloud-backup:** deliver pending withdrawals before switching account ([cfa1ca7](https://github.com/interdisciplinary-xyz/city-turfer/commit/cfa1ca7adc86ae168228f82ce32cb8c1aba1b8ff))
* **cloud-backup:** leave Apple Health off on a restored phone ([598c978](https://github.com/interdisciplinary-xyz/city-turfer/commit/598c9785b54251f190e70574af49326b7445d0ea))
* **cloud-backup:** let backups run while a restore is interrupted ([6c2d82c](https://github.com/interdisciplinary-xyz/city-turfer/commit/6c2d82cddd3c3d34718fd4f98c4353a948a5ed2a))
* **cloud-backup:** merge restores and keep backup on afterwards ([7f9c069](https://github.com/interdisciplinary-xyz/city-turfer/commit/7f9c0698dd3c9236712c1f66843769899b5d50ed))
* **cloud-backup:** never overwrite a newer rename from another phone ([4720e1b](https://github.com/interdisciplinary-xyz/city-turfer/commit/4720e1bdd1ba91d6e2b6465c78af25c718f6489c))
* **cloud-backup:** never restore an activity deleted here, across account switches ([857b86d](https://github.com/interdisciplinary-xyz/city-turfer/commit/857b86d299bda328ab3b6bda8da549d9d9eeb7ed))
* **cloud-backup:** reconcile changes made while off, per-account state, renames ([ad25bfe](https://github.com/interdisciplinary-xyz/city-turfer/commit/ad25bfef8caf7380b465602f98cff8909d396805))
* **cloud-backup:** restore never leaves a row without its activity ([7256f7f](https://github.com/interdisciplinary-xyz/city-turfer/commit/7256f7fe7cd8c1523aca04250427f6a4bef09ed8))
* **cloud-backup:** send the account session token only to the built-in server ([a0b3b8f](https://github.com/interdisciplinary-xyz/city-turfer/commit/a0b3b8fdb482fa791b6d24b8e8fc1e67c8cd52f0))
* **dev:** demo seed resumes with stable ids ([b1e2729](https://github.com/interdisciplinary-xyz/city-turfer/commit/b1e27293c733b6106912bd178edcc9a14f683bda))
* **harness:** allowlist the pnpm scripts read-only agents may run ([3c726df](https://github.com/interdisciplinary-xyz/city-turfer/commit/3c726df7f400ac8750999ee5535db1c37841ada5))
* **harness:** check the PR base for heads outside the branch naming ([c878145](https://github.com/interdisciplinary-xyz/city-turfer/commit/c8781456255bdefac397f7b5cfc7d7f486208c51))
* **harness:** deny gh release create/edit/delete and --squash=true merges ([464a61a](https://github.com/interdisciplinary-xyz/city-turfer/commit/464a61a3ab31f290226e65219ca362da4f4f9924))
* **harness:** deny git push --all, --branches, --mirror and glob refspecs ([7323c7a](https://github.com/interdisciplinary-xyz/city-turfer/commit/7323c7a098e258fbc3ec4d30428e47548654546c))
* **harness:** follow git switch and checkout before judging a bare push ([5f5d4e8](https://github.com/interdisciplinary-xyz/city-turfer/commit/5f5d4e8db9d3941eaf1c71fb2c5c2e40d2f6733c))
* **harness:** hold product-manager's Bash to its edit allowlist ([5e0500d](https://github.com/interdisciplinary-xyz/city-turfer/commit/5e0500da93d353e6da246097edb14772e8a78ed8))
* **harness:** match abbreviated long options in the git guards ([ff42a5d](https://github.com/interdisciplinary-xyz/city-turfer/commit/ff42a5debe7ed652967e402fed5b8b2d6c52bcc5))
* **harness:** read attached and clustered -X in read-only gh api and curl ([e907e2e](https://github.com/interdisciplinary-xyz/city-turfer/commit/e907e2eb732a17e9bacbeafb8898574e756547ae))
* **harness:** treat HUSKY=0 and core.hooksPath overrides as --no-verify ([c2da41c](https://github.com/interdisciplinary-xyz/city-turfer/commit/c2da41c3325810e5c2c0418a3409bbe15c98480c))
* **harness:** unwrap then/do/else and timeout, nice, xargs before the git guards ([3fea2cf](https://github.com/interdisciplinary-xyz/city-turfer/commit/3fea2cf8c669201ca170cef895dea177a90f00fd))
* **health-sync:** link Apple Health imports restored from the backup ([8c33fb2](https://github.com/interdisciplinary-xyz/city-turfer/commit/8c33fb2bb9c0c00941c62e1f60b5f0e183083274))
* **identity:** a 401 on delete changes nothing; keep the token only once a profile is chosen ([574a813](https://github.com/interdisciplinary-xyz/city-turfer/commit/574a8135a4eda2edd010a227d5286719e38b37bd))
* **identity:** adopted history stays closed to the mock password; delete always signs out ([5866690](https://github.com/interdisciplinary-xyz/city-turfer/commit/58666904943723e9c1c8660c5436667758a1ca9c))
* **identity:** finish a failed 'Delete from this phone' later and say so ([110237f](https://github.com/interdisciplinary-xyz/city-turfer/commit/110237f0646ae61e83a31c8541aa08ae7bc20f4b))
* **identity:** keep a deleted account's kept profile for its own email ([f4c1825](https://github.com/interdisciplinary-xyz/city-turfer/commit/f4c18253d0bfea6cac1e2333eadec5438bfe7f23))
* **product:** correct privacy and Apple Health claims on /branding and in the ICP ([6a5a576](https://github.com/interdisciplinary-xyz/city-turfer/commit/6a5a576f5c230af7003994a9e87b5abe09f1c409))
* **sign-in:** ignore a second submit while one is in flight ([d2e4a54](https://github.com/interdisciplinary-xyz/city-turfer/commit/d2e4a54979914339d3b288ada8db17ba57f8a52f))
* **territory:** keep the local Home City on a restored chosenAt tie ([63f8483](https://github.com/interdisciplinary-xyz/city-turfer/commit/63f8483835632fa6c8cb8c9ce7a3344116348b7b))
* **tooling:** harness and docs audits parse frontmatter as real YAML ([4d816c9](https://github.com/interdisciplinary-xyz/city-turfer/commit/4d816c96341688bb2f343f59a5baa630a1fb2b48))
* **tooling:** let commitlint skip the one merged README commit ([837f972](https://github.com/interdisciplinary-xyz/city-turfer/commit/837f9729eb11511504b2970ddc922dc9cff6fe49)), closes [#109](https://github.com/interdisciplinary-xyz/city-turfer/issues/109)
* **web:** clearer Polish waitlist link in the header ([b1b695b](https://github.com/interdisciplinary-xyz/city-turfer/commit/b1b695b91b6f3bb03c69e375e4dac6a5868e0fe9))
* **web:** make /branding a dev-only route instead of pruning the export ([3779c7a](https://github.com/interdisciplinary-xyz/city-turfer/commit/3779c7aafe2d8243e6acb2035787a4dfb181d3fc))
* **web:** page-root hydration warning, test CSS fallback matches the constant ([d9db8ac](https://github.com/interdisciplinary-xyz/city-turfer/commit/d9db8acfb53a0adda27365b2b25f2814b4706cee))
* **web:** product and brand review of /branding ([2bc2d78](https://github.com/interdisciplinary-xyz/city-turfer/commit/2bc2d78ec2e3e6da2af916b3616ea19c6aa8cf5d)), closes [#112](https://github.com/interdisciplinary-xyz/city-turfer/issues/112) [#112](https://github.com/interdisciplinary-xyz/city-turfer/issues/112)
* **web:** shorter page loader, content inert under it, ramp tween waits, boot script tests ([2d3b694](https://github.com/interdisciplinary-xyz/city-turfer/commit/2d3b694d0758decde0dfe966980fc246287d6a2a))
* **web:** show a compact waitlist link in the header on phones ([f7b8f8e](https://github.com/interdisciplinary-xyz/city-turfer/commit/f7b8f8e88b187a0703c8e9d1b3d77db2fdda4c1d))
* **web:** show the page loader only on slow loads and never make the page inert ([dfc1f9c](https://github.com/interdisciplinary-xyz/city-turfer/commit/dfc1f9c6d75fd19a78518f11c0d1f34a307cd31e))
* **web:** swagger contents follow the page, guide last ([274fa31](https://github.com/interdisciplinary-xyz/city-turfer/commit/274fa316b6b432be6932fca0c1004de661e61910))
* **web:** website stories mark the page loaded, add PageLoader story ([053625e](https://github.com/interdisciplinary-xyz/city-turfer/commit/053625ee4ffe75fcbc243ab8b94096faaba0901f))


### Documentation

* **api:** give the full path to AUTH_LIMITS in the api-design skill ([81dd8c3](https://github.com/interdisciplinary-xyz/city-turfer/commit/81dd8c35f9bac03664e70b486e2bd50ee81edd1c))
* **api:** point the Sync tag to the guide below ([baa5be2](https://github.com/interdisciplinary-xyz/city-turfer/commit/baa5be25458d9ad4e63e7cf802f54b0060544a49))
* **api:** production branch, migrate before merge, cron and support runbook ([4fa085f](https://github.com/interdisciplinary-xyz/city-turfer/commit/4fa085f6572bb04639489fba10a4f8939421c897))
* back-end plan for backup, accounts and restore ([b03fc88](https://github.com/interdisciplinary-xyz/city-turfer/commit/b03fc88316bc41c15855a114d75a7b1fee44524c))
* bring the readme up to v0.8.0 ([e9e869a](https://github.com/interdisciplinary-xyz/city-turfer/commit/e9e869ad53f31a75571701243e4ebc986a0674b8))
* **claude:** agents and skills reviewed against the v0.9.0 code ([d4512ff](https://github.com/interdisciplinary-xyz/city-turfer/commit/d4512ff5fc090edab0d08379a783f82c1e2afe81))
* **claude:** agents rewritten to the agent definition standard ([99715c9](https://github.com/interdisciplinary-xyz/city-turfer/commit/99715c9d81fb7156726903bc7d5d2701a894e606))
* **harness:** dark-only check in brand review and agent screenshots ([c8e6ae8](https://github.com/interdisciplinary-xyz/city-turfer/commit/c8e6ae82071fbab8dcc79bbae819c16429ffae31))
* **harness:** describe the tightened Bash guards in the ai-harness skill ([7c3c0c0](https://github.com/interdisciplinary-xyz/city-turfer/commit/7c3c0c0f53c11ee459e658f412435101443cb313))
* integration audit fixes in plan, session log, readme and skills ([3bda6c2](https://github.com/interdisciplinary-xyz/city-turfer/commit/3bda6c20e666660a37103fbe3199fe60b2275198))
* **product:** bring the back-end recommendation note to this branch ([f44519a](https://github.com/interdisciplinary-xyz/city-turfer/commit/f44519ab78a699aefbd98f253ec3b17a4c937f32)), closes [#112](https://github.com/interdisciplinary-xyz/city-turfer/issues/112)
* **product:** product-manager note on the no-account gap ([4089e45](https://github.com/interdisciplinary-xyz/city-turfer/commit/4089e45b356c78554e1a860854db9d9cf5783ec4))
* **product:** record the back-end recommendation and its founder outcome ([cc93e3e](https://github.com/interdisciplinary-xyz/city-turfer/commit/cc93e3ea9060fd75160db61b3220dce8523bce8f))
* refresh probe count after adding icp.md ([b5514ba](https://github.com/interdisciplinary-xyz/city-turfer/commit/b5514ba2448d499d0ee59e2907f823dbebf11893))
* **release:** bring the v0.9.0 session log up to date ([753576b](https://github.com/interdisciplinary-xyz/city-turfer/commit/753576bef042218574faec20aeea40a427aa9484)), closes [#119](https://github.com/interdisciplinary-xyz/city-turfer/issues/119) [#122](https://github.com/interdisciplinary-xyz/city-turfer/issues/122)
* **release:** describe the slow-load-only page loader in the v0.9.0 session log ([50e096d](https://github.com/interdisciplinary-xyz/city-turfer/commit/50e096d3e2b553285ef203cd2889b2ef3b01de30))
* v0.9.0 session log — dark app and Record map turf colours ([b8e68b4](https://github.com/interdisciplinary-xyz/city-turfer/commit/b8e68b4150ea0023277b6a1455b09ea239b6e0db))
* v0.9.0 session log — feat/backend-sync ([ffdcec0](https://github.com/interdisciplinary-xyz/city-turfer/commit/ffdcec0bc8b0c687d2fcc3667b6b639b357f14c8))
* v0.9.0 session log — link [#111](https://github.com/interdisciplinary-xyz/city-turfer/issues/111) ([b91dfda](https://github.com/interdisciplinary-xyz/city-turfer/commit/b91dfdab04c1fc421128ca66815cb1daa5ffa0f6))
* v0.9.0 session log — link [#112](https://github.com/interdisciplinary-xyz/city-turfer/issues/112) ([ddb2acb](https://github.com/interdisciplinary-xyz/city-turfer/commit/ddb2acba02e8b8bb26a22581b27484cd332c2e80))


### Tests

* **app:** live api test expects backup back on after a restore ([fc1049f](https://github.com/interdisciplinary-xyz/city-turfer/commit/fc1049f22e40938665342f4111b2e9283e1dc6e6))
* **e2e:** sign-in, backup and restore against a live local API ([f719b2e](https://github.com/interdisciplinary-xyz/city-turfer/commit/f719b2ee387dfa76669ac268ad55b24b9b3cd3cd))
* **tooling:** skip the branding check when the web build is older than its source ([001571a](https://github.com/interdisciplinary-xyz/city-turfer/commit/001571a6550f458ea165c1a317c9c389cae9fef9))

## [0.8.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.7.0...v0.8.0) (2026-10-20)


### Features

* **activity-log:** move Activity Log's domain and use cases into @cityturfer/core ([8bc6fb3](https://github.com/interdisciplinary-xyz/city-turfer/commit/8bc6fb3a885256126f0f0d1040d2d41785256deb))
* **api:** add the sync changes feed ([af02325](https://github.com/interdisciplinary-xyz/city-turfer/commit/af02325b68d9730858ebdcf8010c3585187f59db))
* **api:** apps/api with every v1 route declared and documented ([feeaa7f](https://github.com/interdisciplinary-xyz/city-turfer/commit/feeaa7ff4551fb509c42b45df9e32e3b51e7f266))
* **api:** async data export, erasure job and consents ([6b1d883](https://github.com/interdisciplinary-xyz/city-turfer/commit/6b1d88399a4797c7d4768c5263ba5346a8295967))
* **api:** live one-way backup on postgres with device tokens ([f2da76f](https://github.com/interdisciplinary-xyz/city-turfer/commit/f2da76f4824d1eeed39d29c7f5aa0a36c3fa5d9f))
* **api:** make the activity log contract sync-ready ([aefbd31](https://github.com/interdisciplinary-xyz/city-turfer/commit/aefbd3192a60cf635707d99c74cdd15f5bd3f2b0))
* **api:** move territory routes under /v1/turf and drop device-only ones ([31f6c97](https://github.com/interdisciplinary-xyz/city-turfer/commit/31f6c9766a69e926287ffd7284420279575f24f3))
* **api:** share contract pieces and show planned routes in swagger ([6ec2c38](https://github.com/interdisciplinary-xyz/city-turfer/commit/6ec2c3885f1ae47a0fd72f8d5ba8533db33da896))
* **app:** add the cloud backup card to the info screen ([1507df4](https://github.com/interdisciplinary-xyz/city-turfer/commit/1507df46ae0a9ef5c608947c900f21961f1c1ae9))
* **app:** apply the brand across the mobile screens ([bba0cb2](https://github.com/interdisciplinary-xyz/city-turfer/commit/bba0cb219c75bf6c3b2c53a56904062583d30fc3))
* **app:** archivo for titles and stats ([5db8d34](https://github.com/interdisciplinary-xyz/city-turfer/commit/5db8d343dff8cf7d928ce9f3caef8796ea1b6aa6))
* **brand:** archivo typeface, contrast check and brand asset templates ([9e206fc](https://github.com/interdisciplinary-xyz/city-turfer/commit/9e206fce115ddafd8cd91783744ea750f6af7432))
* **cloud-backup:** back up activities to the cityturfer api ([be2e22d](https://github.com/interdisciplinary-xyz/city-turfer/commit/be2e22d633cbc6b0bebae23621c101ef7a9fb872))
* **core:** add @cityturfer/core with the shared kernel and core constants ([ab1a514](https://github.com/interdisciplinary-xyz/city-turfer/commit/ab1a5142b359390d56349b6fa0e68e061c4c0f6c))
* **core:** add the activity archive and home city choice queries ([a40a9d5](https://github.com/interdisciplinary-xyz/city-turfer/commit/a40a9d5554742ee849e51c5849cda30ba4dba7b8))
* **core:** expose the catalogue city view for a home city id ([96d02ec](https://github.com/interdisciplinary-xyz/city-turfer/commit/96d02ec81aa58f4d0bc8d6c25bb7ed2993f72e86))
* **core:** list the activity timeline without loading tracks ([52c885e](https://github.com/interdisciplinary-xyz/city-turfer/commit/52c885ef8a508997d095c4af081c745b4632d72d))
* **core:** move Achievements and Identity into @cityturfer/core ([bbefe0d](https://github.com/interdisciplinary-xyz/city-turfer/commit/bbefe0d48108bde703438efdbd47eb0568b503d6))
* **platform:** add migration v8 for cloud backup state ([76b5ab2](https://github.com/interdisciplinary-xyz/city-turfer/commit/76b5ab26c37edf89df8bed9c7b73fa269fb6fa5e))
* **territory:** move Territory's domain and use cases into @cityturfer/core ([fecedd3](https://github.com/interdisciplinary-xyz/city-turfer/commit/fecedd37f06c5a555f3b756bda3101470bb64bde))
* **territory:** softer turf on the record map, chips in one column, reliable e2e taps ([c68fdc2](https://github.com/interdisciplinary-xyz/city-turfer/commit/c68fdc2c84e19ded917fafc5a32fb5aef296d532))
* **territory:** turf toggle on the record map (wip) ([df45d95](https://github.com/interdisciplinary-xyz/city-turfer/commit/df45d954ed1326939158b2cf393cc7c1dfdc7362))
* **ui:** stat unit off Archivo, activity row takes an icon ([f42cb07](https://github.com/interdisciplinary-xyz/city-turfer/commit/f42cb07b626eb45517395bf3f0ba73f0d5b0bf3b))
* **web:** /branding page with the brand definition ([952901a](https://github.com/interdisciplinary-xyz/city-turfer/commit/952901a41eb1094c3c677affa9648beaadb39370))
* **web:** archivo headlines and social share image ([1b6aa2d](https://github.com/interdisciplinary-xyz/city-turfer/commit/1b6aa2d161e00c2f9eff3137014a22f6e648f908))
* **web:** brand the swagger docs page and show the dev toolbar on it ([1d7fa2f](https://github.com/interdisciplinary-xyz/city-turfer/commit/1d7fa2f59e685d25cb2f88e53fee0ec71eecf048))
* **web:** swagger ui at /swagger and an /api proxy on the local site ([8306cad](https://github.com/interdisciplinary-xyz/city-turfer/commit/8306cad037734764741c27f64ab9ab35a646a9aa))


### Bug Fixes

* **web:** swagger header tagline that reads as api docs ([3632b39](https://github.com/interdisciplinary-xyz/city-turfer/commit/3632b3955579e5f145dd74b243c3d6098761b72c))


### Refactoring

* **api:** add seams for real implementations ([42e2d24](https://github.com/interdisciplinary-xyz/city-turfer/commit/42e2d244e7ec6ee0f743a7ab8b8f78d2bee67ee2))
* **core:** prepare the core-bound code for packages/core in place ([d5f0b82](https://github.com/interdisciplinary-xyz/city-turfer/commit/d5f0b827ac2ffa84d5cda155b3275c2b7ed12b96))


### Documentation

* api decision, api-design skill and api-engineer agent ([11dfd4d](https://github.com/interdisciplinary-xyz/city-turfer/commit/11dfd4dc95b6d950f2cec8c6ca948247847087a1))
* api-engineer becomes the back-end engineer agent ([d15c812](https://github.com/interdisciplinary-xyz/city-turfer/commit/d15c812992f86c893a47094ae6e78c3de84e377b))
* **api:** add the guide to swagger and guard the docs against drift ([fff303c](https://github.com/interdisciplinary-xyz/city-turfer/commit/fff303c93d1ee1ca17278625b145c92bc5c6a874))
* **api:** device tokens, migrations and the deploy runbook ([3110f4c](https://github.com/interdisciplinary-xyz/city-turfer/commit/3110f4c7b4bd506c047b1c683651f9df57c114e2))
* **api:** record the sync-first api contract ([a04c104](https://github.com/interdisciplinary-xyz/city-turfer/commit/a04c104f8bfdafdc94d4cf19084dfe041ba33818))
* **brand:** brand foundations, brand-system skill and brand-designer agent ([62098f9](https://github.com/interdisciplinary-xyz/city-turfer/commit/62098f9457ff5abf17305047447347304515522b))
* **cloud-backup:** describe the backup card, context and what leaves the phone ([9e0d8f9](https://github.com/interdisciplinary-xyz/city-turfer/commit/9e0d8f91b27c2e8e5105a1002601d2d12031e8dc))
* **cloud-backup:** say where location data may leave the phone now ([efb8500](https://github.com/interdisciplinary-xyz/city-turfer/commit/efb8500acef1f28e2b4f02cf86a4325895bfbb14))
* **core:** describe packages/core and point docs at the moved code ([c2c5556](https://github.com/interdisciplinary-xyz/city-turfer/commit/c2c55561b186d737f612c7d49655cf3b94cede3f))
* **product:** product brief, product-knowledge skill and product-manager agent ([127d767](https://github.com/interdisciplinary-xyz/city-turfer/commit/127d767f0701e5b2f3355af4228b5474ce3f89de))
* **product:** product owner persona with discovery, strategy and launch skills ([17d4678](https://github.com/interdisciplinary-xyz/city-turfer/commit/17d4678fc367abc95ae416fa9c8d3a74880b241c))
* v0.6.0 and v0.7.0 session logs ([09588bc](https://github.com/interdisciplinary-xyz/city-turfer/commit/09588bccf15d4ef5696893017616bf8bc3f5ca31))
* v0.8.0 session log ([b431fac](https://github.com/interdisciplinary-xyz/city-turfer/commit/b431fac7c490ae8fac8ad54babe0906d6377b95f)), closes [#89](https://github.com/interdisciplinary-xyz/city-turfer/issues/89) [#90](https://github.com/interdisciplinary-xyz/city-turfer/issues/90) [#88](https://github.com/interdisciplinary-xyz/city-turfer/issues/88)
* v0.8.0 session log — [#93](https://github.com/interdisciplinary-xyz/city-turfer/issues/93), [#94](https://github.com/interdisciplinary-xyz/city-turfer/issues/94) merged; [#95](https://github.com/interdisciplinary-xyz/city-turfer/issues/95), [#96](https://github.com/interdisciplinary-xyz/city-turfer/issues/96) open ([598f8ef](https://github.com/interdisciplinary-xyz/city-turfer/commit/598f8ef1537f99b321b1aa0b580f5ee13604ffaf))
* v0.8.0 session log — [#95](https://github.com/interdisciplinary-xyz/city-turfer/issues/95), [#96](https://github.com/interdisciplinary-xyz/city-turfer/issues/96), [#98](https://github.com/interdisciplinary-xyz/city-turfer/issues/98), [#99](https://github.com/interdisciplinary-xyz/city-turfer/issues/99) merged ([612c138](https://github.com/interdisciplinary-xyz/city-turfer/commit/612c1386e89b3596112d77e6fc469c40704410d8))
* v0.8.0 session log — core, cloud backup and brand rollout ([#100](https://github.com/interdisciplinary-xyz/city-turfer/issues/100)–[#106](https://github.com/interdisciplinary-xyz/city-turfer/issues/106)) ([244b030](https://github.com/interdisciplinary-xyz/city-turfer/commit/244b03054cc40948586b48aec9eb303b7286aa2e))
* v0.8.0 session log — turf overlay PR [#94](https://github.com/interdisciplinary-xyz/city-turfer/issues/94) ([cba7c0e](https://github.com/interdisciplinary-xyz/city-turfer/commit/cba7c0eaf668db3c201b4c9a6dbd60ea17efa593))


### Tests

* **api:** one pglite database per test file, emptied between tests ([2e72b45](https://github.com/interdisciplinary-xyz/city-turfer/commit/2e72b454bda70b3b7f3c48d2bca1c46c10a1c5d4))
* **brand:** pin the Archivo font-family CSS variables ([044bb1d](https://github.com/interdisciplinary-xyz/city-turfer/commit/044bb1dca4b09d84375d96ed217c991038649ae5))
* **brand:** track the white label on the danger button ([2188695](https://github.com/interdisciplinary-xyz/city-turfer/commit/21886958e370691dbbec3575bc9d457ca7ee4e3a))
* **e2e:** home city flow retries the record chip tap after a choice ([885f44e](https://github.com/interdisciplinary-xyz/city-turfer/commit/885f44eb5c7220c85a64948d9d597a47219199d4))

## [0.7.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.6.0...v0.7.0) (2026-10-20)


### Features

* **recording:** pick the home city from the top of the record tab ([a382d87](https://github.com/interdisciplinary-xyz/city-turfer/commit/a382d87844f52c51fb35c2112ca334181d6bc7ff))
* **territory:** city picker and turf map opening on the home city ([4830b6e](https://github.com/interdisciplinary-xyz/city-turfer/commit/4830b6e4705732900ed54b10711b17e692d9c49a))
* **territory:** home city, a catalogue city the turf map opens on ([0920814](https://github.com/interdisciplinary-xyz/city-turfer/commit/09208147cd197b7a073fa1025b3abfa54401e64a))


### Bug Fixes

* **territory:** turf map camera on ios and home city refresh from review ([e9dd6fa](https://github.com/interdisciplinary-xyz/city-turfer/commit/e9dd6fa9ecb244edc427a7324e12af92c45212e2))


### Documentation

* **territory:** home city decision, features, skill and e2e coverage ([1a95c48](https://github.com/interdisciplinary-xyz/city-turfer/commit/1a95c486cc1f68a7c7f843212e2c259d470a4465))

## [0.6.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.5.0...v0.6.0) (2026-10-19)


### Features

* **storybook:** cityturfer logo and colours, docs pages, stories for every website piece ([9d395bd](https://github.com/interdisciplinary-xyz/city-turfer/commit/9d395bdbc47a1ed8606006a86aaa45ac904f3d4f))
* **web:** serve the storybook build at /storybook on the local site ([594db00](https://github.com/interdisciplinary-xyz/city-turfer/commit/594db009c3f44ee08bb945add73a079ee1d69a4a))

## [0.5.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.4.0...v0.5.0) (2026-10-19)


### Features

* **brand:** spacing, radii, type scale, themes and CSS variables ([f046b1e](https://github.com/interdisciplinary-xyz/city-turfer/commit/f046b1eefb25d198bd32d30ab421b992ac42834b))
* **storybook:** one Storybook for the app and the website ([f1015e7](https://github.com/interdisciplinary-xyz/city-turfer/commit/f1015e7212c434a957d98b44449289f1213cc7f5))
* **ui:** @cityturfer/ui with Button, Card, Stat, Badge, ActivityRow, TurfLegend ([ab5a4ad](https://github.com/interdisciplinary-xyz/city-turfer/commit/ab5a4adabdf5fc441d688ab59734bc7bbac7be2a))


### Bug Fixes

* **brand:** legend outline, weight and tracking tokens from brand review ([0964b30](https://github.com/interdisciplinary-xyz/city-turfer/commit/0964b30f329d93fc8a0cd1a4bb1266a775deab42))
* **ui:** one react-native for the whole workspace ([12b4b59](https://github.com/interdisciplinary-xyz/city-turfer/commit/12b4b5937a91cc1f0065f0265704374dd1a848a4))


### Refactoring

* **app:** screens use @cityturfer/ui components ([f8ef251](https://github.com/interdisciplinary-xyz/city-turfer/commit/f8ef2513a94862f62beb32fde31c1023c3a2620e))
* **web:** split the hero into synchronous components ([8761638](https://github.com/interdisciplinary-xyz/city-turfer/commit/87616382983c63a4267fd3eb8ea1ddbb5fdcafac))


### Documentation

* design system decision, skill and v0.5.0 session log ([f70f1ac](https://github.com/interdisciplinary-xyz/city-turfer/commit/f70f1acd9bdab4f7d7134291bf9376848763105b))
* v0.5.0 session log with the PR numbers ([63d50bc](https://github.com/interdisciplinary-xyz/city-turfer/commit/63d50bcb06cb1757c31890a87bdccc3fad2f3022))

## [0.4.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.3.0...v0.4.0) (2026-10-19)


### Features

* **health:** apple health card, imported label, simulator seed tool and e2e flow ([1276972](https://github.com/interdisciplinary-xyz/city-turfer/commit/1276972402200534d1acf5de0c1998aaf32a7129))
* **health:** import apple health workouts and save recordings to health ([44e710c](https://github.com/interdisciplinary-xyz/city-turfer/commit/44e710c0395c7da9053ef6c60c98705ba0369ad4))
* **health:** show outings already in cityturfer; e2e accepts reruns ([48a95e6](https://github.com/interdisciplinary-xyz/city-turfer/commit/48a95e60e789372bb93eb4914dc7f1c3e3e76aff))
* **web:** android and app store buttons; app store disabled until launch ([5f9be82](https://github.com/interdisciplinary-xyz/city-turfer/commit/5f9be82bdff3617d68e030d717b8d57aa1b5efa0))
* **web:** android download button; script to publish the apk ([bb5cebf](https://github.com/interdisciplinary-xyz/city-turfer/commit/bb5cebf66a5994cf965149758f0a02fa61652321))
* **web:** buttons in their own row under the text and phones ([1449026](https://github.com/interdisciplinary-xyz/city-turfer/commit/14490269c93061eee24c0e9ce07fbdaa474b6330))
* **web:** centre the hero vertically; tune phone and landscape layouts ([b86e975](https://github.com/interdisciplinary-xyz/city-turfer/commit/b86e97565fdbe3ea7c1756bc13858397241e481d))
* **web:** dashboard screenshot greets Adam ([fe5e393](https://github.com/interdisciplinary-xyz/city-turfer/commit/fe5e39384799aa2b915683293890fdbbfd5ba1e3))
* **web:** gsap entrance and ambient motion; web-motion skill and web-engineer agent ([7062d82](https://github.com/interdisciplinary-xyz/city-turfer/commit/7062d820b006ec5cf25b7590d0b7a910ab76f1b5))
* **web:** waitlist as its own centred section under the hero ([939246a](https://github.com/interdisciplinary-xyz/city-turfer/commit/939246a7f8c45976e90cda5d123555a3bcf5f584))
* **web:** waitlist sign-up through brevo with double opt-in ([f845b96](https://github.com/interdisciplinary-xyz/city-turfer/commit/f845b96bf50278d175ccdd3bd738d72c99ec0d03))


### Bug Fixes

* **android:** crash on the first location update ([033c35c](https://github.com/interdisciplinary-xyz/city-turfer/commit/033c35c131f2d5a50d4de45dfc7e5cbca7a88fb4))
* **mobile:** light status bar on the always-dark screens ([6c18b77](https://github.com/interdisciplinary-xyz/city-turfer/commit/6c18b7735587b988eb7420939c5e7a733edab03d))
* **release:** bump app.json without reformatting it ([5d3cc20](https://github.com/interdisciplinary-xyz/city-turfer/commit/5d3cc20e2cda2560239e89f2ba454f72bc27170e))
* **web:** hero captions wrapped one word per line on short, wide windows ([a51ab5b](https://github.com/interdisciplinary-xyz/city-turfer/commit/a51ab5b82e59c59ef19aefeb70112529f8dab560))


### Documentation

* android e2e notes for the release apk ([ca611d2](https://github.com/interdisciplinary-xyz/city-turfer/commit/ca611d2e1dd628e44061960c22fd86cb7478fdb2))
* android release guide ([7934467](https://github.com/interdisciplinary-xyz/city-turfer/commit/79344676d5b22212109869ee9af32ef216a69e80))
* apple health design, skill and health-engineer agent ([73ab055](https://github.com/interdisciplinary-xyz/city-turfer/commit/73ab055b54f9ebbaae0c741ee6cea64a1bea8fd2))
* apple health in claude.md, architecture, features, e2e and device guide ([0753f0d](https://github.com/interdisciplinary-xyz/city-turfer/commit/0753f0d29a302d313771ac0ad7934a220e484f49))
* format session log ([7e345c3](https://github.com/interdisciplinary-xyz/city-turfer/commit/7e345c3e03f5417ac1f064154d7ae317e4ce9712))
* iphone on the apple health build ([68cbb2b](https://github.com/interdisciplinary-xyz/city-turfer/commit/68cbb2b72411ef1896df94efa28bb1d8ee3c6334))
* v0.4.0 session log ([6980f30](https://github.com/interdisciplinary-xyz/city-turfer/commit/6980f300e31f3525659059c84c9283e26903fae8))
* v0.4.0 session log — android apk, waitlist, motion ([d4d10de](https://github.com/interdisciplinary-xyz/city-turfer/commit/d4d10dea6e8787ef5a43709ffadf63c962d47af9))
* v0.4.0 session log — apple health, store buttons ([1248a18](https://github.com/interdisciplinary-xyz/city-turfer/commit/1248a18fa50324a78b256a15e17beebdac73e8bd))
* v0.4.0 session log — local test run, android exclusion, iphone import ([ca9a362](https://github.com/interdisciplinary-xyz/city-turfer/commit/ca9a362b1aa477841f7e4a9b2dd8ac27d39126f8))


### Tests

* **e2e:** back navigation that works on Android too ([12f3fc3](https://github.com/interdisciplinary-xyz/city-turfer/commit/12f3fc3bd323470675147fb6ee02c6a2ad537519))
* **e2e:** close the expo dev menu on android's first launch ([a6d4b69](https://github.com/interdisciplinary-xyz/city-turfer/commit/a6d4b69a24fca8ab54f03f11c7695fe94132b3c3))

## [0.3.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.2.0...v0.3.0) (2026-10-18)


### Features

* **web:** app screenshots in the hero; dev server through portless ([8333a31](https://github.com/interdisciplinary-xyz/city-turfer/commit/8333a31d0286802e536ad601874819578946cf1e))
* **web:** dev toolbar from empatalk; session log up to date ([d935cb4](https://github.com/interdisciplinary-xyz/city-turfer/commit/d935cb44582d08911020cd5e6612f62b1f8f9da1)), closes [#50](https://github.com/interdisciplinary-xyz/city-turfer/issues/50) [-#52](https://github.com/interdisciplinary-xyz/-/issues/52)
* **web:** hero-only landing page in English and Polish ([3dc88e3](https://github.com/interdisciplinary-xyz/city-turfer/commit/3dc88e32ca9f10fd993fe5688142a85f2f77ad16)), closes [#53](https://github.com/interdisciplinary-xyz/city-turfer/issues/53)
* **web:** landing page and shared brand and config packages ([84faeb6](https://github.com/interdisciplinary-xyz/city-turfer/commit/84faeb623fad7e56f31a088cc09923a180fb5fc7))


### Documentation

* apps/mobile paths in the v0.3.0 session log and monorepo decision ([ce9b56f](https://github.com/interdisciplinary-xyz/city-turfer/commit/ce9b56ff4d3af83337e8588856c91240f0cb7071))
* v0.3.0 session log and monorepo decision ([d8d547b](https://github.com/interdisciplinary-xyz/city-turfer/commit/d8d547b722221c1f3ac44de0d7fde155e6932d18))
* v0.3.0 session log, [#54](https://github.com/interdisciplinary-xyz/city-turfer/issues/54) merged and scope complete ([9122286](https://github.com/interdisciplinary-xyz/city-turfer/commit/9122286827d6fab20b5a18bcdf5c42389f400557))

## [0.2.0](https://github.com/interdisciplinary-xyz/city-turfer/compare/v0.1.0...v0.2.0) (2026-10-18)


### Features

* **achievements:** add getting started checklist to dashboard ([b00efe4](https://github.com/interdisciplinary-xyz/city-turfer/commit/b00efe4b58a2720f667665985183cc69e8ae1c32))
* **achievements:** list of achievements with progress ([8afe3b1](https://github.com/interdisciplinary-xyz/city-turfer/commit/8afe3b1e6e86e9c4373f818752afc04c7ca13a1b))
* **achievements:** summarize unlocked count and the next achievement within reach ([0c5e862](https://github.com/interdisciplinary-xyz/city-turfer/commit/0c5e8626fb31959c8c085811fc9bcda10def0f97))
* **activity-log:** setting to turn street estimates for gps gaps off ([901b9cb](https://github.com/interdisciplinary-xyz/city-turfer/commit/901b9cbfaa0b03e4c613eda196a345f28880901b))
* **app-shell:** dashboard as the start tab; history moves out of the tab bar ([74dae86](https://github.com/interdisciplinary-xyz/city-turfer/commit/74dae8619224eba0c7aba91fe21c3b24acdd473e))
* **app-shell:** open a menu from the me tab with profile, account and info ([a40a574](https://github.com/interdisciplinary-xyz/city-turfer/commit/a40a5746d396705407af48f52f1293cb8c974b9b))
* **app-shell:** open the me tab as a drawer with profile, account and info ([27c7b8e](https://github.com/interdisciplinary-xyz/city-turfer/commit/27c7b8e104a4dc8e7dcd3e01c4ec7e1343b6a695))
* **identity:** rename the mock account to admin@cityturfer.com ([2247afa](https://github.com/interdisciplinary-xyz/city-turfer/commit/2247afafd76e93918c6625993eb8635d5abbd37e))


### Bug Fixes

* **activity-log:** estimate only gps gaps, never manual pauses, and harden router use ([3d32c44](https://github.com/interdisciplinary-xyz/city-turfer/commit/3d32c445cbcc0ab0d71d3f22e018e69e0dd8cb29))
* **dev:** gate demo seeder behind dev tools and add demo data removal ([41a5f9d](https://github.com/interdisciplinary-xyz/city-turfer/commit/41a5f9df75b78111417c6b6e99ad44fe6b07be26))
* **identity:** move from email to password with the keyboard's next key ([44dd8bb](https://github.com/interdisciplinary-xyz/city-turfer/commit/44dd8bbab00107bdc93b8779d28b1105ebd63657))
* **platform:** dead-letter poisoned outbox events and prune recording data ([cc3f971](https://github.com/interdisciplinary-xyz/city-turfer/commit/cc3f971b595b2d5d7ed3114292cb8a5341680cb4))
* **recording:** keep recording through transient keychain errors in headless launches ([74a77ea](https://github.com/interdisciplinary-xyz/city-turfer/commit/74a77ea36f5606ddb5a2c8d0fa9fdce410810926))
* **recording:** make finish accessible and fix on-colour contrast ([99ebc7a](https://github.com/interdisciplinary-xyz/city-turfer/commit/99ebc7a19cc55387a452ee37c714ec17839c4132))
* **recording:** reconcile the merged race, auto-pause and retention fixes ([00b50e8](https://github.com/interdisciplinary-xyz/city-turfer/commit/00b50e890ef58f171696775c8c5eafe3225a458d)), closes [#29](https://github.com/interdisciplinary-xyz/city-turfer/issues/29) [#30](https://github.com/interdisciplinary-xyz/city-turfer/issues/30) [#31](https://github.com/interdisciplinary-xyz/city-turfer/issues/31) [#31](https://github.com/interdisciplinary-xyz/city-turfer/issues/31) [#30](https://github.com/interdisciplinary-xyz/city-turfer/issues/30) [#29](https://github.com/interdisciplinary-xyz/city-turfer/issues/29) [#30](https://github.com/interdisciplinary-xyz/city-turfer/issues/30) [#30](https://github.com/interdisciplinary-xyz/city-turfer/issues/30) [#29](https://github.com/interdisciplinary-xyz/city-turfer/issues/29)
* **recording:** resume auto-pause after long stops without doppler speed ([0a7dfae](https://github.com/interdisciplinary-xyz/city-turfer/commit/0a7dfae0e0755b32ecf9733095504f016ae665fe))
* **recording:** serialize recording commands and never revive an ended session ([e679c4a](https://github.com/interdisciplinary-xyz/city-turfer/commit/e679c4aeee78af50945d0d121e7cfa003773c320))
* **recording:** treat android zero speed and altitude as unknown in toFix ([eec1abc](https://github.com/interdisciplinary-xyz/city-turfer/commit/eec1abc8540f62870e19c9c1d6f7d98e3f86386f))
* stop tracking the node_modules symlink committed by a merge ([57e7a14](https://github.com/interdisciplinary-xyz/city-turfer/commit/57e7a1478db421923fc357a5d1df30b0d8c6f7b6)), closes [#33](https://github.com/interdisciplinary-xyz/city-turfer/issues/33)


### Documentation

* **engineering:** add the domain architecture and feature inventory ([44fcfe4](https://github.com/interdisciplinary-xyz/city-turfer/commit/44fcfe45b9163bac74b5d597a8b60941e149228d))
* **engineering:** record architecture decisions and the maplibre adr ([5ecb7a7](https://github.com/interdisciplinary-xyz/city-turfer/commit/5ecb7a742b10a5137cca8076d1dca1c557aac605))
* **engineering:** update decisions for the merged outbox, seeder and gap-route changes ([ea30871](https://github.com/interdisciplinary-xyz/city-turfer/commit/ea30871885a2e060d118f4e5a010df3bb58a3d14)), closes [#30](https://github.com/interdisciplinary-xyz/city-turfer/issues/30) [#33](https://github.com/interdisciplinary-xyz/city-turfer/issues/33) [#27](https://github.com/interdisciplinary-xyz/city-turfer/issues/27)
* make markdown readable in the IDE ([b04d186](https://github.com/interdisciplinary-xyz/city-turfer/commit/b04d1869961f2ab1e808db5ae07a776585eeca11))
* **operations:** add the incident runbook and the ota release procedure ([ef26456](https://github.com/interdisciplinary-xyz/city-turfer/commit/ef264569f02ddf62e1fa93582e408d534cc96991))
* **process:** add the notebook backlog and the session migration policy ([19305fd](https://github.com/interdisciplinary-xyz/city-turfer/commit/19305fd4aa21979bf3b51a91cdef6a2eff92fc44))
* **process:** adopt docs conventions, frontmatter and fix doc rot ([eb23295](https://github.com/interdisciplinary-xyz/city-turfer/commit/eb23295ef5e01bdb5da562905f7fdd8d4d33c864))
* **process:** bring the docs audit up to date with scope ([869b80c](https://github.com/interdisciplinary-xyz/city-turfer/commit/869b80cc6d4062871e8dacd76bb99f561f126fa7))
* **readme:** restructure the readme in the empatalk format ([a50882b](https://github.com/interdisciplinary-xyz/city-turfer/commit/a50882bc53d889acc3330164fd3a5608469d28dc))
* **readme:** update screens for the dashboard navigation ([c2c45e4](https://github.com/interdisciplinary-xyz/city-turfer/commit/c2c45e40bfee2471c432ea2d158692844e676ed2))
* **session:** bring the v0.2.0 log up to date after the v0.1.0 release ([f45638f](https://github.com/interdisciplinary-xyz/city-turfer/commit/f45638ff40185b8789f4c8b7df7bf78005efef86))
* **session:** start the v0.2.0 session log ([96ea9a7](https://github.com/interdisciplinary-xyz/city-turfer/commit/96ea9a70e42635a718bbe7ea2ae9cfb82dcb3d68))
* **tooling:** record node tool test baseline ([fd6a049](https://github.com/interdisciplinary-xyz/city-turfer/commit/fd6a0493b423a0cde5b2df2f49f54a881da69d39))


### Tests

* **e2e:** cover the dashboard and route history through it ([66fd6b4](https://github.com/interdisciplinary-xyz/city-turfer/commit/66fd6b44edcb4966d3650a7c41a4e640f29bfaff))
* **e2e:** dismiss the iOS save-password prompt after sign-in ([52e6a2f](https://github.com/interdisciplinary-xyz/city-turfer/commit/52e6a2f9e3bf1a88c6a9e3cac6a3b010ed59f384))
* **shared-kernel:** read oracle numbers from route-stats instead of hard-coding ([e4f1c52](https://github.com/interdisciplinary-xyz/city-turfer/commit/e4f1c52396147a1b8554acd9c7110e7170c14239))
* **territory:** pin turf strength and tiers to shared vectors ([73b4ea4](https://github.com/interdisciplinary-xyz/city-turfer/commit/73b4ea47f05447c9e1e08093d60cc71681d944b0))


### CI/CD

* run quality on every pull request and lint all commits ([ecc8db9](https://github.com/interdisciplinary-xyz/city-turfer/commit/ecc8db995010cf4045c9389564765b125ffd07fd))

## 0.1.0 (2026-10-17)


### Features

* **activity-log:** estimate recording gaps along streets ([f30bb5b](https://github.com/interdisciplinary-xyz/city-turfer/commit/f30bb5b44f657853f73a5241cad374aa658425ac))
* **activity-log:** record activities from finished sessions with history and detail ([a365e55](https://github.com/interdisciplinary-xyz/city-turfer/commit/a365e559507ccadfb0f8df54306df438cc45ad07))
* **app-shell:** reorder tabs to Turf, Stats, Record, History, Me ([2ffc74b](https://github.com/interdisciplinary-xyz/city-turfer/commit/2ffc74b10f1f2d1a3d3e23ab950a748ea5fd0c3b))
* **app-shell:** tab bar with raised Record button and a Stats tab ([bca462f](https://github.com/interdisciplinary-xyz/city-turfer/commit/bca462f4979f03a8fed1a8ef1112d11046bc74bc))
* **app:** screens, composition root, OTA update check and demo history ([7a95379](https://github.com/interdisciplinary-xyz/city-turfer/commit/7a953792d1b00af1b6e93093c3288389f3ac2fc2))
* **brand:** add the cityturfer identity, logo and icon pipeline ([bcef769](https://github.com/interdisciplinary-xyz/city-turfer/commit/bcef76996f92d2796cb13da6688a3d36a6be44af))
* **brand:** apply cityturfer icon, splash and app name ([cbce52c](https://github.com/interdisciplinary-xyz/city-turfer/commit/cbce52ca065beb23f2cdeb7ed1ab2bdaece031b1))
* **identity:** mock sign-in behind an AuthGateway port ([96857bb](https://github.com/interdisciplinary-xyz/city-turfer/commit/96857bbecd6bbd038a6b16ca847cce285d9b77b7))
* **platform:** shared kernel, SQLite platform and transactional outbox ([48d3dc0](https://github.com/interdisciplinary-xyz/city-turfer/commit/48d3dc0608d44693158f5a90fa7dbb050cffef73))
* **recording:** background GPS recording with fix filter, auto-pause and recovery ([06e1195](https://github.com/interdisciplinary-xyz/city-turfer/commit/06e119558e83e71be09e26b3407a066306b9a047))
* **territory:** permanent turf on an H3 grid with a glowing Turf map ([48a1a3c](https://github.com/interdisciplinary-xyz/city-turfer/commit/48a1a3c6d8849704474943b24c1aaeafd843db0e))


### Bug Fixes

* **app-shell:** keep Record as the start tab after the reorder ([e546173](https://github.com/interdisciplinary-xyz/city-turfer/commit/e546173044706b8d6c212c45abfd3d4a442bebf2))
* **recording:** hold an iOS background activity session while recording ([76d64c9](https://github.com/interdisciplinary-xyz/city-turfer/commit/76d64c976fb6e43667c05612335f0b293375c05e))
* **recording:** repair gap-bridged tracks and log background tracking state ([6680344](https://github.com/interdisciplinary-xyz/city-turfer/commit/6680344214a6d3906c81344ec528e92d0e08703f))
* **recording:** stream fixes from CLLocationUpdate.liveUpdates in a background session ([0e26f3c](https://github.com/interdisciplinary-xyz/city-turfer/commit/0e26f3c4af8818a98371291e6c69616377aaba5d))
* **ui:** draw recording gaps as dashed connectors so the whole route is visible ([5a48fe4](https://github.com/interdisciplinary-xyz/city-turfer/commit/5a48fe4d1335d655dbad2bfe657408ec904d58da))


### Refactoring

* move shared constants to src/constants ([6abd0ee](https://github.com/interdisciplinary-xyz/city-turfer/commit/6abd0ee92d7f8ce6e9a9aaa9b6df71dc8aa13d5f))
* rename files to kebab-case ([6188916](https://github.com/interdisciplinary-xyz/city-turfer/commit/6188916c5de7d4e65e9bfd179dd4a2382e9368fb))


### Documentation

* **session:** add v0.1.0 session log ([a550276](https://github.com/interdisciplinary-xyz/city-turfer/commit/a550276e21918c2c119341b8f12f5c021480717e))
* **session:** log day 2 — background tracking fix, tab bar, refactors ([2598465](https://github.com/interdisciplinary-xyz/city-turfer/commit/2598465d338befaf0a7d49a8d3b0c9822f14bbca))
* **session:** note branded build installed on device ([7723d44](https://github.com/interdisciplinary-xyz/city-turfer/commit/7723d44c98ce8776ea63ae1a42a5ed6d75e33b3f))


### Tests

* **e2e:** add maestro regression suite for v0.1.0 features ([9a0a4dc](https://github.com/interdisciplinary-xyz/city-turfer/commit/9a0a4dc7b7710e3123ea1207875a4f1e6a5118d8))

# Changelog

All notable changes to this project will be documented in this file.
