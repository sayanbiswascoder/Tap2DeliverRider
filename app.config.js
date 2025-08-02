export default () => ({
  "expo": {
    "name": "Tap2Deliver Rider",
    "slug": "Tap2Deliver Rider",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "tap2deliverrider",
    "userInterfaceStyle": "automatic",
    "newArchEnabled": true,
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "googleServicesFile": "./google-services.json",
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/icon.png",
        "backgroundColor": "#FFB627"
      },
      "edgeToEdgeEnabled": true,
      "package": "in.tap2deliver.rider"
    },
    "web": {
      "bundler": "metro",
      "output": "static",
      "favicon": "./assets/images/icon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "image": "./assets/images/icon.png",
          "imageWidth": 300,
          "resizeMode": "contain",
          "backgroundColor": "#FFB627"
        }
      ],
      [
        "expo-notifications",
        {
          "icon": "./assets/images/notification_icon.png",
          "color": "#FFB627",
          "defaultChannel": "default",
          "enableBackgroundRemoteNotifications": true,
          "sounds": ["./assets/audios/notification.mp3", "./assets/audios/notification.wav"],
        }
      ]
    ],
    "experiments": {
      "typedRoutes": true
    },
    "notification": {
      "icon": "./assets/images/notification_icon.png",
      "color": "#FFB627"
    },
    "extra": {
      API_URI: process.env.API_URI
    }
  }
})
