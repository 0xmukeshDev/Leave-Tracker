import { LightningElement,wire } from 'lwc';
import getLeaveRequests from '@salesforce/apex/LeaveRequstController.getLeaveRequests';
import LEAVEREQUEST from '@salesforce/schema/LeaveRequest__c'
import NAME from '@salesforce/schema/LeaveRequest__c.Name';
import FROMDATE from '@salesforce/schema/LeaveRequest__c.From_Date__c';
import TODATE from '@salesforce/schema/LeaveRequest__c.To_Date__C';
import REASON from '@salesforce/schema/LeaveRequest__c.Reason__c';
import STATUS from '@salesforce/schema/LeaveRequest__c.Status__c';
import USER from '@salesforce/schema/LeaveRequest__c.User__c';
import MANAGERCOMMENTS from '@salesforce/schema/LeaveRequest__c.Manager_Comment__c';

import USERID from '@salesforce/user/Id';
import {ShowToastEvent} from 'lightning/platformShowToastEvent'
import { refreshApex } from '@salesforce/apex';

const myLeaveFields = {
    Name: {
        label: 'Name',
        fieldName: NAME.fieldApiName
    },

    FromDate: {
        label: 'From Date',
        fieldName: FROMDATE.fieldApiName,
        type: 'date'
    },

    ToDate: {
        label: 'To Date',
        fieldName: TODATE.fieldApiName,
        type: 'date'
    },

    Reason: {
        label: 'Reason',
        fieldName: REASON.fieldApiName
    },

    Status: {
        label: 'Status',
        fieldName: STATUS.fieldApiName,
        cellAttributes: {
            class: { fieldName: 'cellClass' }
        }
    },
     ManagerComment: {
        label: 'Manager Comment',
        fieldName: MANAGERCOMMENTS.fieldApiName
    },
    User:{
        label: 'User',
        fieldName : USER.fieldApiName
    }
};
const actionColumn = {
    label : 'Action',
    type: 'button',
    typeAttributes: {
        label: 'Edit',
        name: 'Edit',
        disabled: { fieldName: 'isEditable' }
    }
};

export default class LeaveRequests extends LightningElement {
  
      
      recordId = '';
      currentUserId = USERID;
      rawWiredData
      leaveRequestObject = LEAVEREQUEST.objectApiName;
      leaveRequest = [];
      myLeaveFields = myLeaveFields;
      columns = [...Object.values(myLeaveFields), actionColumn];
      showModal = false;
      
  
     @wire(getLeaveRequests) 
          wiredMyLeave(result){
            this.rawWiredData = result;
            
             
              if(result.data){
                  this.leaveRequest = result.data.map((item)=>{
                      return {...item,
                          cellClass:item.Status__c === 'Approved'
                              ? 'slds-text-color_success slds-text-align_center'
                              : item.Status__c === 'Rejected'
                              ? 'slds-text-color_error slds-text-align_center'
                              : 'slds-text-align_center',
                          isEditable : item.Status__c  != 'Pending'
                      }
                  })
                   console.log("lavel", JSON.stringify(this.leaveRequest));
              }
              if(result.error){
                  console.log("There was error fetching the data", result.error);
                  
              }
          }
  
          rowActionHandler(event){
              this.showModal = true;
              this.recordId = event.detail.row.Id;
          }
          closeModal(event){
              this.showModal = false;
  
          }
          recordEditSuccessHandler(event){
              console.log("success");
              
              this.showModal = false;
              this.showToast('Data saved successfully', 'succes', 'success','dismissable');
              refreshApex(this.rawWiredData)
              // this.leaveRequest = this.leaveRequest.map((row)=>{
              //     if(row.Id === event.detail.Id){
              //        return {
              //             ...row,
              //             Status__c : 'Pending'
              //         }
  
              //     }
              //     return row;
              // })
          }
          newRequestHandler(){
              this.showModal = true;
              this.recordId = '';
          }
  
        
  
          get modelHeaderName(){
              return this.recordId === '' ? 'Create new Leave' : 'Update new Leave'
          }
           showToast(message, title, variant,mode){
             const toastEvent =  new ShowToastEvent({message, title, variant,mode});
              this.dispatchEvent(toastEvent);
          }
      
  }