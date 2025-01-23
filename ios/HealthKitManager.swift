//import Foundation
//import HealthKit
//
//@objc(HealthKitManager)
//class HealthKitManager: RCTEventEmitter {
//  let healthStore = HKHealthStore()
//  var stepObserverQuery: HKObserverQuery?
//  
//  // Request HealthKit permissions
//  @objc func requestPermissions(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
//    guard HKHealthStore.isHealthDataAvailable() else {
//      reject("HealthKit not available", "HealthKit is not supported on this device", nil)
//      return
//    }
//    
//    let typesToRead: Set<HKObjectType> = [
//      HKObjectType.quantityType(forIdentifier: .stepCount)!,
//      HKObjectType.quantityType(forIdentifier: .heartRate)!
//    ]
//    
//    healthStore.requestAuthorization(toShare: nil, read: typesToRead) { success, error in
//      if success {
//        resolve("HealthKit permissions granted")
//      } else {
//        reject("Permissions error", "Failed to get permissions", error)
//      }
//    }
//  }
//  
//  // Fetch step count data
//  @objc func fetchStepCount(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
//    let stepType = HKQuantityType.quantityType(forIdentifier: .stepCount)!
//    let now = Date()
//    let startOfDay = Calendar.current.startOfDay(for: now)
//    let predicate = HKQuery.predicateForSamples(withStart: startOfDay, end: now, options: .strictStartDate)
//    
//    let query = HKStatisticsQuery(quantityType: stepType, quantitySamplePredicate: predicate, options: .cumulativeSum) { _, result, error in
//      if let error = error {
//        reject("Query error", "Failed to fetch steps", error)
//        return
//      }
//      
//      if let quantity = result?.sumQuantity() {
//        let stepCount = quantity.doubleValue(for: HKUnit.count())
//        resolve(stepCount)
//      } else {
//        resolve(0)
//      }
//    }
//    
//    healthStore.execute(query)
//  }
//  
//  @objc func startStepCountObserver(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
//    
//    // Simulate a step count update for testing in the simulator
//    // DispatchQueue.main.asyncAfter(deadline: .now() + 5) { [weak self] in
//    //   self?.sendEvent(withName: "StepCountUpdated", body: ["message": "Simulated step count update"])
//    //   print("Simulated step count update sent")
//    // }
//    // resolve("Simulated observer started")
//    
//    // Real HealthKit observer query for physical devices
//   guard HKHealthStore.isHealthDataAvailable() else {
//     reject("HealthKit not available", "HealthKit is not supported on this device", nil)
//     return
//   }
//   
//   guard let stepType = HKObjectType.quantityType(forIdentifier: .stepCount) else {
//     reject("Data type error", "Unable to create step count type", nil)
//     return
//   }
//   
//   stepObserverQuery = HKObserverQuery(sampleType: stepType, predicate: nil) { [weak self] query, completionHandler, error in
//     if let error = error {
//       print("Observer query error: \(error.localizedDescription)")
//       return
//     }
//     
//     // Notify React Native
//     self?.sendEvent(withName: "StepCountUpdated", body: ["message": "Step count data updated!! Push to server!!12345"])
//     completionHandler()
//   }
//   
//   if let query = stepObserverQuery {
//     healthStore.execute(query)
//     healthStore.enableBackgroundDelivery(for: stepType, frequency: .immediate) { success, error in
//       if success {
//         print("Background delivery enabled")
//         resolve("Observer query started")
//       } else {
//         reject("Background delivery error", "Failed to enable background delivery", error)
//       }
//     }
//   }
//  }
//  
//  // Stop the observer query
//  @objc func stopStepCountObserver(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
//    if let query = stepObserverQuery {
//      healthStore.stop(query)
//      stepObserverQuery = nil
//      resolve("Observer query stopped")
//    } else {
//      reject("Observer query error", "No observer query found", nil)
//    }
//  }
//  
//  override static func requiresMainQueueSetup() -> Bool {
//    return false
//  }
//  
//  override func supportedEvents() -> [String] {
//    return ["StepCountUpdated"] // Define the event name
//  }
//  
//  // Helper function to send events to React Native
//  private func notifyReactNativeEvent() {
//    // Implement event notification in Step 4
//    NotificationCenter.default.post(name: NSNotification.Name("StepCountUpdated"), object: nil)
//  }
//}
