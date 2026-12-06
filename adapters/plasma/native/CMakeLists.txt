cmake_minimum_required(VERSION 3.25)

project(WindowMoverNative VERSION 0.0.6 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_AUTOMOC ON)

find_package(ECM REQUIRED NO_MODULE)

set(CMAKE_MODULE_PATH ${ECM_MODULE_PATH})

include(KDEInstallDirs6)
include(KDECMakeSettings)
include(ECMQmlModule)
include(ECMQtDeclareLoggingCategory)

find_package(Qt6 REQUIRED COMPONENTS
    Core Gui Qml Quick Widgets DBus
)

find_package(KF6 REQUIRED COMPONENTS
    CoreAddons Config GlobalAccel I18n
    KIO Notifications XmlGui Service
    WindowSystem
)

find_package(Plasma REQUIRED)
find_package(PlasmaQuick REQUIRED)
find_package(PlasmaActivities REQUIRED)
find_package(PlasmaActivitiesStats REQUIRED)
find_package(KSysGuard REQUIRED)
find_package(LibNotificationManager REQUIRED)
find_package(LibTaskManager REQUIRED)

add_subdirectory(applets/taskmanager)
