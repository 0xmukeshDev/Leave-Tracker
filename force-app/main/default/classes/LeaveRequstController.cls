public with sharing class LeaveRequstController {
    public static Id currentUserId = UserInfo.getUserId();
    public static string  BASE_QUERY = 'SELECT Id,Name,From_Date__c,To_Date__c,Reason__c,Status__c,Manager_Comment__c,User__r.ManagerId,User__r.Name From LeaveRequest__c ';
    @AuraEnabled(cacheable=true)
    public static List<LeaveRequest__c> getMyLeaves(){
        try {
            
            String myLeaves= BASE_QUERY +  ' WHERE User__c=:currentUserId ORDER BY CreatedDate DESC';
            return Database.query(myLeaves);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<LeaveRequest__c> getLeaveRequests(){
        try {
           
            String myLeaves=BASE_QUERY + 
            ' WHERE User__r.ManagerId=:currentUserId ORDER BY CreatedDate DESC';
            return Database.query(myLeaves);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
}